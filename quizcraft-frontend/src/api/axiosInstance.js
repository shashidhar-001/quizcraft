import axios from "axios";

const SKIP_REDIRECT_URLS = [
  "/attempt/submit",
  "/attempt/submit-solo",
  "/room/join",
  "/room/create",
  "/room/start",
];

const axiosInstance = axios.create({
  baseURL: "http://localhost:8080",
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const status = error.response?.status;

    const shouldSkip = SKIP_REDIRECT_URLS.some(
      (skip) => url.includes(skip));

    // Only redirect to login if 401 AND not a critical action
    if (status === 401 && !shouldSkip) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;