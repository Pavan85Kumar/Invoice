import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export function useInvoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchInvoices = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getInvoices(params);
      setInvoices(data.invoices || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadInvoice = async (file) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.uploadInvoice(file);
      setInvoices(prev => [data.invoice, ...prev]);
      return data.invoice;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateInvoice = async (id, updates) => {
    try {
      const data = await api.updateInvoice(id, updates);
      setInvoices(prev => prev.map(inv => inv.id === id ? data.invoice : inv));
      return data.invoice;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const deleteInvoice = async (id) => {
    try {
      await api.deleteInvoice(id);
      setInvoices(prev => prev.filter(inv => inv.id !== id));
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  return {
    invoices,
    loading,
    error,
    fetchInvoices,
    uploadInvoice,
    updateInvoice,
    deleteInvoice,
  };
}
