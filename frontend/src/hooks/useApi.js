/**
 * useApi – a reusable hook for loading data from the API.
 *
 *   const { data, loading, error, reload, setData } = useApi(
 *     (signal) => fetchJobs({ status }, signal),
 *     [status] // re-fetch whenever these values change
 *   );
 *
 * - Cancels the previous request if the inputs change before it finishes
 *   (AbortController), so a slow old response can never overwrite a newer one.
 * - Keeps the previous data while re-loading, so the screen doesn't flash.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export function useApi(fetcher, dependencies) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadCount, setReloadCount] = useState(0);

  // Always call the latest fetcher without re-running the effect on every render.
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: null }));

    fetcherRef
      .current(controller.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setState((previous) => ({ ...previous, loading: false, error }));
        }
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  /** Update the loaded data locally (e.g. after deleting an item) without re-fetching. */
  const setData = useCallback((updater) => {
    setState((previous) => ({
      ...previous,
      data: typeof updater === 'function' ? updater(previous.data) : updater,
    }));
  }, []);

  return { ...state, reload, setData };
}
