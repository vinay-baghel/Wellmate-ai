
import axios from "axios";

const apiBaseUrl = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

let csrfToken: string | null = null;

let csrfTokenRequest: Promise<string> | null = null;

const getCsrfToken = async (): Promise<string> => {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfTokenRequest) {
    csrfTokenRequest = axios
      .get(`${apiBaseUrl}/csrf-token`, {
        withCredentials: true,
      })
      .then((response) => {
        csrfToken = response.data.csrfToken;
        return csrfToken as string;
      })
      .finally(() => {
        csrfTokenRequest = null;
      });
  }

  return csrfTokenRequest;
};

// Attach CSRF token to mutation requests
api.interceptors.request.use(async (config) => {
  const method = config.method?.toLowerCase();

  const protectedMethods = ["post", "put", "patch", "delete"];

  if (method && protectedMethods.includes(method)) {
    const token = await getCsrfToken();

    config.headers.set("X-CSRF-Token", token);
  }

  return config;
});

export default api;
