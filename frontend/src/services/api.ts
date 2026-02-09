import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
});

// Request interceptor to add the JWT token to the headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.warn('⚠️ No auth token found for request to:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for handling token expiration or other global errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized errors
    if (error.response?.status === 401) {
      console.error('❌ Unauthorized request. Token may be expired or missing.');

      // Get current path to check if we're already on login page
      const currentPath = window.location.pathname;

      // Only clear token and redirect if not already on login page
      if (!currentPath.includes('/login')) {
        localStorage.removeItem('authToken');

        // Show toast notification
        if (typeof window !== 'undefined' && (window as any).toast) {
          (window as any).toast.error('Session expired. Please login again.');
        }

        // Redirect to login page
        window.location.href = '/login';
      }
    }

    // Handle other error codes
    if (error.response?.status === 403) {
      console.error('❌ Forbidden: You do not have permission to access this resource.');
      if (typeof window !== 'undefined' && (window as any).toast) {
        (window as any).toast.error('Access denied. Insufficient permissions.');
      }
    }

    if (error.response?.status === 500) {
      console.error('❌ Server error occurred.');
      if (typeof window !== 'undefined' && (window as any).toast) {
        (window as any).toast.error('Server error. Please try again later.');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
