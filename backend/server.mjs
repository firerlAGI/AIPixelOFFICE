import http from 'node:http';

const PORT = Number(process.env.PORT || 3001);
const AI_BASE_URL = (process.env.TRAE_GAME_AI_BASE_URL || process.env.AI_BASE_URL || '').replace(/\/$/, '');
const AI_MODEL = process.env.TRAE_GAME_AI_MODEL || process.env.AI_MODEL || 'gpt-5.4';
const AI_API_KEYS = parseApiKeys(
  process.env.TRAE_GAME_AI_API_KEYS,
  process.env.AI_API_KEYS,
  process.env.TRAE_GAME_AI_API_KEY,
  process.env.AI_API_KEY,
);

let nextApiKeyIndex = 0;

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

const MANDATORY_DIALOGUE_PROMPTS = {
  traebot:
    'You are speaking directly to AstBot, the bot across from you, not to the user. Treat the latest input as AstBot\'s line and reply to AstBot so the conversation keeps flowing naturally.',
  astbot:
    'You are speaking directly to TraeBot, the bot across from you, not to the user. Treat the latest input as TraeBot\'s line and reply to TraeBot so the conversation keeps flowing naturally.',
};

const SYSTEM_SUFFIX = `You MUST respond ONLY with a valid JSON object. Do not wrap it in markdown code blocks like \`\`\`json. The JSON object must have the following schema:
{
  "text": "Your response text to the user",
  "emotion": "idle" | "happy" | "confused",
  "action": "nod" | "shake" | "blink" | "glow" | "float",
  "status": "responding",
  "stats": {
    "mood": number (-10 to 10),
    "energy": number (-10 to 10),
    "affinity": number (-10 to 10),
    "trust": number (-10 to 10)
  }
}`;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, JSON_HEADERS);
  res.end(JSON.stringify(payload));
}

function parseApiKeys(...rawValues) {
  return rawValues
    .filter(Boolean)
    .flatMap((raw) => String(raw).split(/[\n,]+/))
    .map((key) => key.trim())
    .filter(Boolean);
}

function clampStat(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(-10, Math.min(10, Math.round(numeric)));
}

function cleanModelContent(content) {
  if (typeof content !== 'string') {
    if (Array.isArray(content)) {
      return content
        .map((part) => (typeof part?.text === 'string' ? part.text : ''))
        .join('')
        .trim();
    }
    return '';
  }

  let cleaned = content.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned.trim();
}

function normalizeResponse(payload) {
  return {
    text: typeof payload?.text === 'string' ? payload.text : '',
    emotion: typeof payload?.emotion === 'string' ? payload.emotion : 'idle',
    action: typeof payload?.action === 'string' ? payload.action : 'blink',
    status: typeof payload?.status === 'string' ? payload.status : 'responding',
    stats: {
      mood: clampStat(payload?.stats?.mood),
      energy: clampStat(payload?.stats?.energy),
      affinity: clampStat(payload?.stats?.affinity),
      trust: clampStat(payload?.stats?.trust),
    },
  };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function getMandatoryDialoguePrompt(botId) {
  return MANDATORY_DIALOGUE_PROMPTS[botId] ?? '';
}

function buildMessages(botId, systemPrompt, input, logHistory = []) {
  const mandatoryDialoguePrompt = getMandatoryDialoguePrompt(botId);
  const mergedSystemPrompt = [mandatoryDialoguePrompt, systemPrompt, SYSTEM_SUFFIX]
    .filter(Boolean)
    .join('\n\n');

  return [
    {
      role: 'system',
      content: mergedSystemPrompt,
    },
    ...logHistory.map((log) => ({
      role: log?.role === 'bot' ? 'assistant' : log?.role,
      content: String(log?.content ?? ''),
    })),
    {
      role: 'user',
      content: input,
    },
  ];
}

function buildKeyAttemptOrder() {
  if (!AI_API_KEYS.length) return [];
  const startIndex = nextApiKeyIndex % AI_API_KEYS.length;
  const order = [];
  for (let offset = 0; offset < AI_API_KEYS.length; offset += 1) {
    order.push((startIndex + offset) % AI_API_KEYS.length);
  }
  nextApiKeyIndex = (startIndex + 1) % AI_API_KEYS.length;
  return order;
}

function shouldRetryWithAnotherKey(error) {
  const statusCode = Number(error?.statusCode) || 0;
  return (
    error?.code === 'FETCH_FAILED' ||
    statusCode === 401 ||
    statusCode === 429 ||
    statusCode >= 500
  );
}

async function requestChatCompletionWithKey(endpoint, apiKey, body) {
  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    const wrappedError = new Error(error instanceof Error ? error.message : 'Upstream fetch failed');
    wrappedError.code = 'FETCH_FAILED';
    throw wrappedError;
  }

  const rawText = await response.text();
  let parsed;
  try {
    parsed = rawText ? JSON.parse(rawText) : {};
  } catch {
    parsed = { raw: rawText };
  }

  if (!response.ok) {
    const message = parsed?.error?.message || parsed?.message || `Upstream API error: ${response.status}`;
    const error = new Error(message);
    error.statusCode = response.status;
    throw error;
  }

  return parsed;
}

async function requestChatCompletion(body) {
  if (!AI_BASE_URL || !AI_API_KEYS.length) {
    throw new Error('Backend model API is not configured');
  }

  const endpoint = AI_BASE_URL.endsWith('/chat/completions')
    ? AI_BASE_URL
    : `${AI_BASE_URL}/chat/completions`;

  let lastError;
  for (const keyIndex of buildKeyAttemptOrder()) {
    try {
      const result = await requestChatCompletionWithKey(endpoint, AI_API_KEYS[keyIndex], body);
      nextApiKeyIndex = (keyIndex + 1) % AI_API_KEYS.length;
      return result;
    } catch (error) {
      lastError = error;
      if (!shouldRetryWithAnotherKey(error)) {
        throw error;
      }
    }
  }

  throw lastError || new Error('Upstream API request failed');
}

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    sendJson(res, 400, { error: 'Missing request URL' });
    return;
  }

  const url = new URL(req.url, 'http://127.0.0.1');

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(res, 200, {
      ok: true,
      model: AI_MODEL,
      hasBaseUrl: Boolean(AI_BASE_URL),
      hasApiKey: AI_API_KEYS.length > 0,
      keyPoolSize: AI_API_KEYS.length,
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/chat') {
    try {
      const body = await readJsonBody(req);
      const botId = String(body?.botId ?? '').trim();
      const input = String(body?.input ?? '').trim();
      const systemPrompt = String(body?.systemPrompt ?? '').trim();
      const maxTokens = Math.max(10, Math.min(2000, Number(body?.maxTokens) || 100));
      const logHistory = Array.isArray(body?.logHistory) ? body.logHistory : [];

      if (!MANDATORY_DIALOGUE_PROMPTS[botId]) {
        sendJson(res, 400, { error: 'botId is required and must be valid' });
        return;
      }

      if (!input) {
        sendJson(res, 400, { error: 'input is required' });
        return;
      }

      const upstream = await requestChatCompletion({
        model: AI_MODEL,
        messages: buildMessages(botId, systemPrompt, input, logHistory),
        temperature: 0.7,
        max_tokens: maxTokens,
      });

      const content = cleanModelContent(upstream?.choices?.[0]?.message?.content);
      const payload = normalizeResponse(JSON.parse(content));
      if (!payload.text) {
        throw new Error('Model response is missing text');
      }

      sendJson(res, 200, payload);
    } catch (error) {
      const statusCode = Number(error?.statusCode) || 500;
      sendJson(res, statusCode, {
        error: error instanceof Error ? error.message : 'Unknown backend error',
      });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Trae game API listening on http://127.0.0.1:${PORT}`);
});
