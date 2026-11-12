// useApi: loads data with a GET request and tracks loading and errors.
// Use it like this:
//   const { data, loading, error, reload } = useApi('/api/items');
// Call reload() after a create, update or delete to get fresh data.
import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../api/client.js';

export function useApi(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await apiFetch(path);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  // Load once when the page opens, and again if the path changes
  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}
