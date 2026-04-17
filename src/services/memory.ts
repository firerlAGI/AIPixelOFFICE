import type { BotId } from '../store/useBotStore';
import { ocfsAppend, ocfsEnsureFile, ocfsList, ocfsRead, ocfsWrite } from './ocfs';

export const WORKSPACES_ROOT = 'workspaces';
export const SHARED_ROOT = `${WORKSPACES_ROOT}/shared`;
export const SHARED_MEMORY_MD = `${SHARED_ROOT}/MEMORY.md`;
export const SHARED_DAILY_DIR = `${SHARED_ROOT}/memory/`;
export const SHARED_KB_DIR = `${SHARED_ROOT}/kb/`;

export const botRoot = (botId: BotId) => `${WORKSPACES_ROOT}/${botId}`;
export const botMemoryMd = (botId: BotId) => `${botRoot(botId)}/MEMORY.md`;
export const botDailyDir = (botId: BotId) => `${botRoot(botId)}/memory/`;

const ymd = (d = new Date()) => d.toISOString().slice(0, 10);
const hms = (d = new Date()) => d.toLocaleTimeString();
const dailyPath = (dir: string, date = ymd()) => `${dir}${date}.md`;

export const ensureMemoryScaffold = () => {
  ocfsEnsureFile(SHARED_MEMORY_MD, `# MEMORY\n\n`);
  ocfsEnsureFile(dailyPath(SHARED_DAILY_DIR), `# ${ymd()}\n\n`);
  ocfsEnsureFile(SHARED_KB_DIR, `__DIR__`);
  ocfsEnsureFile(botMemoryMd('traebot'), `# MEMORY\n\n`);
  ocfsEnsureFile(botMemoryMd('astbot'), `# MEMORY\n\n`);
  ocfsEnsureFile(dailyPath(botDailyDir('traebot')), `# ${ymd()}\n\n`);
  ocfsEnsureFile(dailyPath(botDailyDir('astbot')), `# ${ymd()}\n\n`);
};

export const memory_get = (path: string) => {
  ensureMemoryScaffold();
  return ocfsRead(path);
};

export const memory_search = (
  query: string,
  opts: { botId?: BotId; topK?: number } = {}
) => {
  ensureMemoryScaffold();
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const topK = opts.topK ?? 5;
  const prefixes = [SHARED_ROOT];
  if (opts.botId) prefixes.push(botRoot(opts.botId));

  const candidates: string[] = [];
  for (const prefix of prefixes) {
    candidates.push(`${prefix}/MEMORY.md`);
    for (const p of ocfsList(`${prefix}/memory/`)) candidates.push(p);
  }

  const hits: Array<{ path: string; snippet: string; score: number }> = [];
  for (const path of candidates) {
    const content = ocfsRead(path);
    if (!content) continue;
    const idx = content.toLowerCase().indexOf(q);
    if (idx === -1) continue;
    const start = Math.max(0, idx - 80);
    const end = Math.min(content.length, idx + q.length + 160);
    const snippet = content.slice(start, end).replace(/\s+/g, ' ').trim();
    hits.push({ path, snippet, score: 1 });
  }

  hits.sort((a, b) => b.score - a.score);
  return hits.slice(0, topK);
};

export const memory_writeDaily = (botId: BotId, text: string) => {
  ensureMemoryScaffold();
  const date = ymd();
  const sharedDaily = dailyPath(SHARED_DAILY_DIR, date);
  const botDaily = dailyPath(botDailyDir(botId), date);
  const line = `- ${hms()} [${botId}] ${text.replace(/\s+/g, ' ').trim()}\n`;
  ocfsAppend(sharedDaily, line);
  ocfsAppend(botDaily, line);
};

export const memory_mergeToMemory = (maxLines = 30) => {
  ensureMemoryScaffold();
  const sharedDaily = memory_get(dailyPath(SHARED_DAILY_DIR, ymd()));
  const lines = sharedDaily
    .split('\n')
    .map((x) => x.trim())
    .filter((x) => x.startsWith('- '));
  const tail = lines.slice(Math.max(0, lines.length - maxLines)).join('\n');
  if (!tail) return;
  const prev = memory_get(SHARED_MEMORY_MD);
  const merged = `${prev}\n## ${ymd()} (merged)\n${tail}\n`;
  ocfsWrite(SHARED_MEMORY_MD, merged);
};

const memoryPaths = () => {
  ensureMemoryScaffold();

  return [
    SHARED_MEMORY_MD,
    ...ocfsList(SHARED_DAILY_DIR),
    botMemoryMd('traebot'),
    ...ocfsList(botDailyDir('traebot')),
    botMemoryMd('astbot'),
    ...ocfsList(botDailyDir('astbot')),
  ].filter((path, index, arr) => arr.indexOf(path) === index);
};

export const memory_exportText = () => {
  const exportedAt = new Date().toLocaleString();
  const sections = memoryPaths()
    .map((path) => {
      const content = memory_get(path).trim();
      return `## ${path}\n\n${content || '(empty)'}`;
    })
    .join('\n\n');

  return [
    '# Local Memory Export',
    '',
    `Exported At: ${exportedAt}`,
    '',
    sections,
    '',
  ].join('\n');
};
