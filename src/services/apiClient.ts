import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'https://localhost:7177/api/Employees',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor — surface backend error messages cleanly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
