import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
    timeout: 60000,
});

// Attach JWT token to all requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('krishisetu_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle auth errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('krishisetu_token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
