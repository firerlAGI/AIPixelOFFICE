import { SHARED_KB_DIR, ensureMemoryScaffold, memory_get } from './memory';
import { ocfsList } from './ocfs';

export const kb_status = () => {
  ensureMemoryScaffold();
  return {
    ok: Boolean(memory_get(SHARED_KB_DIR)),
    root: SHARED_KB_DIR,
  };
};

export const kb_list = () => {
  ensureMemoryScaffold();
  return ocfsList(SHARED_KB_DIR);
};

export const kb_search = async (_query: string, _topK = 5) => {
  ensureMemoryScaffold();
  return [] as string[];
};

