import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add interceptors if needed
api.interceptors.request.use((config) => {
  // Add auth tokens here if using Firebase/JWT
  return config;
});

export default api;
