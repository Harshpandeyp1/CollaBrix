import axios from "axios";

const deployedApiBaseUrl = "https://collabrix-1-bw34.onrender.com/api";
const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL || deployedApiBaseUrl;
const localApiBaseUrl = "http://localhost:8080/api";

export let API_BASE_URL = configuredApiBaseUrl.replace(/\/+$/, "");

const resolveApiBaseUrl = async () => {
  if (!import.meta.env.DEV || import.meta.env.VITE_API_BASE_URL) {
    return API_BASE_URL;
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(`${localApiBaseUrl}/health`, {
      signal: controller.signal,
    });

    if (response.ok) {
      API_BASE_URL = localApiBaseUrl;
    }
  } catch {
    // The local backend is optional; use the deployed service when it is unavailable.
  } finally {
    window.clearTimeout(timeout);
  }

  return API_BASE_URL;
};

const apiBaseUrlReady = resolveApiBaseUrl();

export const getApiOrigin = () => {
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    return new URL(API_BASE_URL).origin;
  }

  if (import.meta.env.DEV) {
    return "http://localhost:8080";
  }

  return typeof window !== "undefined" ? window.location.origin : "";
};

export const getWebSocketUrl = () => {
  const apiOrigin = getApiOrigin();
  if (!apiOrigin) {
    return "";
  }

  const url = new URL("/ws", apiOrigin);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.toString();
};

const api = axios.create({
  baseURL: API_BASE_URL,
});
api.interceptors.request.use(async (config) => {
  config.baseURL = await apiBaseUrlReady;
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
