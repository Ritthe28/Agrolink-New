import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL?.trim() || "http://localhost:4000/api";

const api = axios.create({
  baseURL: /^https?:\/\/[^/?#]+\/*$/i.test(apiUrl)
    ? apiUrl.replace(/\/+$/, "") + "/api"
    : apiUrl
});

// Add the saved token to outgoing API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

export default api;
