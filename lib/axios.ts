import axios from 'axios';
import { authToken } from './auth';


const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000',
  headers: {
    'Content-Type': 'application/json',
  },
});


axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await authToken.getAuthToken();
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      await authToken.removeAuthToken();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      // Handle unauthorized access, e.g., redirect to login
    }
    if (error.code === 'ECONNABORTED' || error.message === 'Network Error') {
      if (typeof window !== 'undefined') {
        window.location.href = '/network-error';
      }
      console.error('Network error - please check your connection.');
    }
    return Promise.reject(error);
  }
);


export default axiosInstance;