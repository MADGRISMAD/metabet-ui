// Minimal observable store: a single source of UI state with pub/sub.
// Components subscribe and re-render on change. This keeps features decoupled
// and gives the app room to grow without threading callbacks everywhere.
export function createStore(initialState) {
  let state = { ...initialState };
  const listeners = new Set();

  function getState() {
    return state;
  }

  // Merge a partial update and notify subscribers. Accepts either an object or
  // an updater function (prev) => partial.
  function setState(patch) {
    const next = typeof patch === 'function' ? patch(state) : patch;
    state = { ...state, ...next };
    for (const listener of listeners) listener(state);
    return state;
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { getState, setState, subscribe };
}
