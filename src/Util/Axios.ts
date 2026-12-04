import axios, { AxiosError, AxiosRequestConfig } from "axios";
import type { AppStore } from "../Redux/store";
import { API_URI } from "./Config";
import { refreshAccessToken } from "./RefreshAccessToken";
import { LOGOUT_ASYNC, SET_ACCESS_TOKEN } from "../Redux/auth";

export const AXIOS_API = axios.create({ baseURL: API_URI, timeout: 5000 });

let refreshPromise: Promise<string> | null = null;

const getFreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = refreshAccessToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

export const setupInterceptors = (store: AppStore) => {
  AXIOS_API.interceptors.request.use((config) => {
    config.headers = config.headers ?? {};
    config.headers["x-access-token"] = store.getState().auth.ACCESS_TOKEN;
    return config;
  });

  AXIOS_API.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const original = error.config as AxiosRequestConfig & { _retry?: boolean };

      if (error.response?.status !== 401 || !original || original._retry) {
        return Promise.reject(error);
      }
      original._retry = true;

      try {
        const token = await getFreshAccessToken();
        store.dispatch(SET_ACCESS_TOKEN(token));
        console.log("Refreshed access token");
        return AXIOS_API(original);
      } catch (refreshError) {
        store.dispatch(LOGOUT_ASYNC());
        return Promise.reject(refreshError);
      }
    },
  );
};
