import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing auth data on mount
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    
    setLoading(false);
  }, []);

  // Auto-logout on token expiry
  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expiryTime = payload.exp * 1000;
        const currentTime = Date.now();
        
        // Enrich email from token if available and missing in user
        if (user && (!user.email || user.email === '')) {
          const emailFromToken = payload.email || payload.eml || payload.mail;
          if (emailFromToken) {
            const nextUser = { ...user, email: emailFromToken };
            setUser(nextUser);
            localStorage.setItem('user', JSON.stringify(nextUser));
          }
        }

        if (expiryTime <= currentTime) {
          logout();
          return;
        }
        
        const timeUntilExpiry = expiryTime - currentTime;
        const timeoutId = setTimeout(() => {
          logout();
        }, timeUntilExpiry);
        
        return () => clearTimeout(timeoutId);
      } catch (error) {
        console.error('Error parsing token:', error);
        logout();
      }
    }
  }, [token]);

  // Enrich user profile if email is missing
  useEffect(() => {
    const enableMe = (import.meta && import.meta.env && import.meta.env.VITE_ENABLE_ME) === 'true';
    const shouldFetchProfile = enableMe && token && user && (!user.email || user.email === 'N/A');
    if (!shouldFetchProfile) return;

    const controller = new AbortController();
    const baseUrl = (import.meta && import.meta.env && import.meta.env.VITE_API_URL)
      ? import.meta.env.VITE_API_URL
      : 'http://localhost:8080/api';

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${baseUrl}/auth/me`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = await res.json();
        const nextUser = {
          username: data.username || user.username,
          email: data.email || user.email || '',
        };
        setUser(nextUser);
        localStorage.setItem('user', JSON.stringify(nextUser));
      } catch (e) {
        // ignore fetch errors for profile enrichment
      }
    };

    fetchProfile();
    return () => controller.abort();
  }, [token, user]);

  // Also try to enrich from JWT payload once user is available
  useEffect(() => {
    if (!token || !user || user.email) return;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const emailFromToken = payload.email || payload.eml || payload.mail;
      if (emailFromToken) {
        const nextUser = { ...user, email: emailFromToken };
        setUser(nextUser);
        localStorage.setItem('user', JSON.stringify(nextUser));
      }
    } catch {}
  }, [token, user]);

  const login = (userData, authToken) => {
    // Merge with any existing stored user to preserve email if backend omits it
    let existing = null;
    try {
      existing = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {}
    const mergedUser = {
      username: userData?.username || existing?.username || '',
      email: (userData && userData.email !== undefined) ? userData.email : (existing?.email || ''),
    };
    setUser(mergedUser);
    setToken(authToken);
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(mergedUser));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const isAuthenticated = () => {
    return !!token && !!user;
  };

  const value = {
    user,
    token,
    login,
    logout,
    isAuthenticated,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;