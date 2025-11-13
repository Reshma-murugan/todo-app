import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';

// Prefer env-configured API; fallback to localhost
const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL)
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:8080/api';

export const useFetch = () => {
  const { logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    return headers;
  };

  const handleResponse = async (response) => {
    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        // Token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        logout();
        const msg = response.status === 401 ? 'Authentication failed' : 'Access denied. Please login again.';
        throw new Error(msg);
      }

      // Try to parse JSON error body, else fall back to text
      let message = `HTTP ${response.status}`;
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData && (errorData.message || errorData.error)) {
          message = errorData.message || errorData.error;
        }
      } else {
        const text = await response.text().catch(() => '');
        if (text) message = text;
      }
      throw new Error(message);
    }
    
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    
    return null;
  };

  // Fetch with timeout support
  const fetchWithTimeout = async (resource, options = {}, timeoutMs = 10000) => {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(resource, { ...options, signal: controller.signal });
      return res;
    } finally {
      clearTimeout(id);
    }
  };

  // Retry helper (exponential backoff) for transient failures
  const withRetry = async (fn, { retries = 2, baseDelay = 300 } = {}) => {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (err) {
        // Only retry on network/abort/5xx indicated by thrown errors from fetch phase
        const msg = String(err && err.message ? err.message : err);
        const isAbort = err?.name === 'AbortError';
        const isNetwork = msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('TypeError: Network request failed');
        if (attempt >= retries || isAbort || !isNetwork) throw err;
        attempt += 1;
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await sleep(delay);
      }
    }
  };

  const fetchData = useCallback(async (url, options = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const method = (options.method || 'GET').toUpperCase();
      const doRequest = async () => {
        const response = await fetchWithTimeout(`${API_BASE_URL}${url}`, {
          headers: getAuthHeaders(),
          ...options,
          headers: {
            ...getAuthHeaders(),
            ...options.headers,
          },
        }, options.timeoutMs || 10000);
        return response;
      };

      // Retry only safe/idempotent GETs by default
      const response = method === 'GET'
        ? await withRetry(doRequest, { retries: 2, baseDelay: 300 })
        : await doRequest();

      const data = await handleResponse(response);
      return data;
    } catch (err) {
      // Improve error message for connectivity
      if (!navigator.onLine) {
        const friendly = 'You appear to be offline. Check your internet connection.';
        setError(friendly);
        throw new Error(friendly);
      }
      const base = API_BASE_URL;
      const msg = (err && err.message) ? err.message : 'Request failed';
      const friendly = msg.includes('Failed to fetch') || msg.includes('NetworkError')
        ? `Cannot reach backend at ${base}. Ensure the server is running and accessible.`
        : msg;
      setError(friendly);
      throw new Error(friendly);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  const get = useCallback((url) => {
    return fetchData(url, { method: 'GET' });
  }, [fetchData]);

  const post = useCallback((url, data) => {
    return fetchData(url, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }, [fetchData]);

  const put = useCallback((url, data) => {
    return fetchData(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }, [fetchData]);

  const del = useCallback((url) => {
    return fetchData(url, { method: 'DELETE' });
  }, [fetchData]);

  return {
    loading,
    error,
    get,
    post,
    put,
    delete: del,
  };
};