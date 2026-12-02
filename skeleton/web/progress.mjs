// Progress and file edits in the browser's localStorage. Storage is injected so tests can fake it. Nothing here throws.
export const KEY_PREFIX = 'kiro-lab:v1:';

export function createProgress(storage) {
  const key = (app, unit) => `${KEY_PREFIX}${app}:${unit}`;
  const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };
  return {
    key,
    load(app, unit) {
      const raw = safe(() => storage.getItem(key(app, unit)), null);
      if (typeof raw !== 'string') return null;
      const v = safe(() => JSON.parse(raw), null);
      return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
    },
    save(app, unit, state) { return safe(() => { storage.setItem(key(app, unit), JSON.stringify(state)); return true; }, false); },
    reset(app, unit) { return safe(() => { storage.removeItem(key(app, unit)); return true; }, false); },
    isDone(app, unit) { const s = this.load(app, unit); return !!(s && s.done === true); },
  };
}
