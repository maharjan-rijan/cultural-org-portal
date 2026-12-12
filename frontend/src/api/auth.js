import { api } from "@/api/axios";

export const authApi = {
  login: (payload) => api.post("/auth/login", payload).then((r) => r.data), // { identifier, password } -> { token, user }
  forgotPassword: (payload) =>
    api.post("/auth/forgot-password", payload).then((r) => r.data), // { email }
  resetPassword: (payload) =>
    api.post("/auth/reset-password", payload).then((r) => r.data), // { token, email, password, password_confirmation }
  logout: () => api.post("/auth/logout").then((r) => r.data),
  me: () => api.get("/me").then((r) => r.data),
};
