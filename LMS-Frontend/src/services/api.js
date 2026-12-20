
import axios from "axios";

const BASE_URL = "http://127.0.0.1:8000/api/v1/";

const api = axios.create({
  baseURL: BASE_URL,
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const accessToken = sessionStorage.getItem("access");

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Shared refresh request
let refreshPromise = null;

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Do not retry the same request repeatedly
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    // Do not refresh for authentication-related endpoints
    const excludedUrls = [
      "users/login/",
      "users/token/refresh/",
      "users/forgot-password/",
      "users/reset-password/",
    ];

    const isExcluded = excludedUrls.some((url) =>
      originalRequest.url?.includes(url)
    );

    if (isExcluded) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = sessionStorage.getItem("refresh");

    if (!refreshToken) {
      sessionStorage.removeItem("access");
      sessionStorage.removeItem("refresh");
      sessionStorage.removeItem("user");

      window.dispatchEvent(new Event("auth:logout"));

      return Promise.reject(error);
    }

    try {
      // Refresh only once when multiple requests fail together
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${BASE_URL}users/token/refresh/`, {
            refresh: refreshToken,
          })
          .then((response) => {
            const newAccessToken = response.data.access;

            if (!newAccessToken) {
              throw new Error("New access token was not received.");
            }

            sessionStorage.setItem("access", newAccessToken);

            // Save rotated refresh token if rotation is enabled
            if (response.data.refresh) {
              sessionStorage.setItem(
                "refresh",
                response.data.refresh
              );
            }

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      // Retry original request with new access token
      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);

    } catch (refreshError) {
      console.error(
        "Token Refresh Failed:",
        refreshError.response?.data || refreshError.message
      );

      sessionStorage.removeItem("access");
      sessionStorage.removeItem("refresh");
      sessionStorage.removeItem("user");

      window.dispatchEvent(new Event("auth:logout"));

      return Promise.reject(refreshError);
    }
  }
);

export default api;
