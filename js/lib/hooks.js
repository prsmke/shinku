import { useCallback, useEffect, useState } from "../react.js";

/** Loads data when the page opens, and again after reload(). */
export function useData(load, deps = []) {
  const [state, setState] = useState({ loading: true });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let current = true;
    load().then(
      (data) => current && setState({ data }),
      (e) => current && setState({ error: e.message }),
    );
    return () => { current = false; };
  }, [...deps, turn]);
  return { ...state, reload: useCallback(() => setTurn((n) => n + 1), []) };
}

/** Runs a button or form action and keeps its message. */
export function useAction() {
  const [state, setState] = useState({});
  const run = useCallback(async (work) => {
    setState({ busy: true });
    try {
      const ok = await work();
      setState({ ok: typeof ok === "string" ? ok : undefined });
    } catch (e) {
      setState({ error: e.message });
    }
  }, []);
  const fail = useCallback((error) => setState({ error }), []);
  const clear = useCallback(() => setState({}), []);
  return { ...state, run, fail, clear };
}
