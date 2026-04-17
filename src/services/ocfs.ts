export type OcPath = string;

const KEY_PREFIX = 'ocfs:';

const keyOf = (path: OcPath) => `${KEY_PREFIX}${path}`;

export const ocfsEnsureFile = (path: OcPath, initial: string) => {
  const k = keyOf(path);
  if (localStorage.getItem(k) == null) localStorage.setItem(k, initial);
};

export const ocfsRead = (path: OcPath) => localStorage.getItem(keyOf(path)) ?? '';

export const ocfsWrite = (path: OcPath, content: string) => {
  localStorage.setItem(keyOf(path), content);
};

export const ocfsAppend = (path: OcPath, chunk: string) => {
  const prev = ocfsRead(path);
  ocfsWrite(path, prev + chunk);
};

export const ocfsList = (prefixPath: OcPath) => {
  const prefixKey = keyOf(prefixPath);
  const out: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (!k) continue;
    if (!k.startsWith(prefixKey)) continue;
    out.push(k.slice(KEY_PREFIX.length));
  }
  return out.sort();
};

