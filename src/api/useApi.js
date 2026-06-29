/**
 * src/api/useApi.js
 * useApi(fetchFn, deps?) – runs async fn, returns { data, loading, error, refetch }
 * useMutation(mutateFn)  – returns { mutate, loading, error }
 */
import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * useApi
 * @param {Function} fetchFn - () => Promise<any>
 * @param {Array}    deps    - dependency array (re-runs when deps change)
 * @param {any}      initial - initial data value
 */
export function useApi(fetchFn, deps = [], initial = null) {
  const [data, setData]       = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const mounted = useRef(true);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      if (mounted.current) setData(result);
    } catch (err) {
      if (mounted.current) setError(err.message || 'Unknown error');
    } finally {
      if (mounted.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    mounted.current = true;
    run();
    return () => { mounted.current = false; };
  }, [run]);

  return { data, loading, error, refetch: run };
}

/**
 * useMutation
 * @param {Function} mutateFn - (payload) => Promise<any>
 */
export function useMutation(mutateFn) {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [data, setData]       = useState(null);

  const mutate = useCallback(async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const result = await mutateFn(payload);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'Unknown error');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mutateFn]);

  return { mutate, loading, error, data };
}

export default useApi;
