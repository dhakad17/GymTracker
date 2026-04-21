import axios from 'axios';
import { Platform } from 'react-native';

// Use explicit local IP so physical Expo Go devices on WiFi can reach it
const baseURL = 'http://192.168.1.14:8080';

const client = axios.create({
  baseURL,
  timeout: 3000, // 3 seconds timeout to prevent infinite white screens
  headers: {
    'Content-Type': 'application/json',
  },
});

export const setAuthToken = (token) => {
  if (token) {
    client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete client.defaults.headers.common['Authorization'];
  }
};

export default client;
