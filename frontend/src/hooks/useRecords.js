import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';

export function useRecords() {
  const { api } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/records');
      setRecords(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch records');
    } finally {
      setLoading(false);
    }
  }, [api]);

  const createRecord = async (data) => {
    const res = await api.post('/records', data);
    setRecords((prev) => [res.data, ...prev]);
    return res.data;
  };

  const updateRecord = async (id, data) => {
    const res = await api.put(`/records/${id}`, data);
    setRecords((prev) => prev.map((r) => (r.id === id ? res.data : r)));
    return res.data;
  };

  const deleteRecord = async (id) => {
    await api.delete(`/records/${id}`);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  return { records, loading, error, fetchRecords, createRecord, updateRecord, deleteRecord };
}
