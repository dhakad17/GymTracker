import React, { createContext, useState, useEffect } from 'react';
import client, { setAuthToken } from '../api/client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const silentLogin = async () => {
      try {
        const credentials = {
          email: 'rohit@example.com',
          password: 'password123'
        };

        const res = await client.post('/auth/login', credentials).catch(async () => {
          await client.post('/auth/register', { ...credentials, name: 'Rohit' });
          return await client.post('/auth/login', credentials);
        });

        const jwt = res.data.token;
        const userInfo = res.data.user;
        if (jwt) {
          setToken(jwt);
          setAuthToken(jwt);
          setUser(userInfo);
          console.log("Silent login successful, User ID:", userInfo?.id);
        }
      } catch (err) {
        console.error("Silent login failed. Backend may not be running.");
      } finally {
        setIsReady(true);
      }
    };
    
    silentLogin();
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, isReady }}>
      {isReady ? children : null}
    </AuthContext.Provider>
  );
};
