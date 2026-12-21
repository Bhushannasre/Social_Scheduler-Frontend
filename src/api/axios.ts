import axios from "axios";

const api = axios.create({
  // Trailing slash removed so "https://api.example.com/" + "/api/..." doesn't become "//api"
  baseURL: (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, ""),
});

// Always send the saved token, even for requests made before AuthProvider's effect runs
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  } catch {
    // storage unavailable: send the request without a token
  }
  return config;
});

// An expired or invalid token sends the user back to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url ?? "";
    if (
      error.response?.status === 401 &&
      !url.includes("/api/auth/") &&
      window.location.pathname !== "/login"
    ) {
      try {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      } catch {
        // ignore
      }
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
