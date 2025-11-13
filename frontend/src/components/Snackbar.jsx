import React, { createContext, useContext, useState, useCallback } from 'react';

const SnackbarContext = createContext(null);

export const useSnackbar = () => {
  const ctx = useContext(SnackbarContext);
  if (!ctx) throw new Error('useSnackbar must be used within SnackbarProvider');
  return ctx;
};

let idCounter = 0;

const SnackbarProvider = ({ children }) => {
  const [snacks, setSnacks] = useState([]);

  const enqueueSnackbar = useCallback((message, variant = 'info', duration = 2500) => {
    const id = ++idCounter;
    setSnacks((prev) => [...prev, { id, message, variant }]);
    if (duration > 0) {
      setTimeout(() => {
        setSnacks((prev) => prev.filter((s) => s.id !== id));
      }, duration);
    }
  }, []);

  const removeSnackbar = useCallback((id) => {
    setSnacks((prev) => prev.filter((s) => s.id !== id));
  }, []);

  return (
    <SnackbarContext.Provider value={{ enqueueSnackbar }}>
      {children}
      <div style={{ position: 'fixed', bottom: 16, left: 16, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {snacks.map((s) => (
          <div key={s.id}
               style={{
                 background: s.variant === 'success' ? '#10b981' : s.variant === 'error' ? '#ef4444' : s.variant === 'info' ? '#3b82f6' : '#6b7280',
                 color: '#fff',
                 minWidth: 200,
                 maxWidth: 420,
                 padding: '10px 14px',
                 borderRadius: 8,
                 boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'space-between'
               }}
          >
            <span style={{ marginRight: 12 }}>{s.message}</span>
            <button onClick={() => removeSnackbar(s.id)} style={{ background: 'transparent', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700 }}>×</button>
          </div>
        ))}
      </div>
    </SnackbarContext.Provider>
  );
};

export default SnackbarProvider;
