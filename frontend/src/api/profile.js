import { api } from "@/api/axios";

export const profileApi = {
  update: (payload) => api.put("/me/profile", payload).then((r) => r.data), // -> { user }
  updatePassword: (payload) =>
    api.put("/me/password", payload).then((r) => r.data), // -> { message }
  uploadAvatar: (file) => {
    const form = new FormData();
    form.append("avatar", file);
    return api.post("/me/avatar", form).then((r) => r.data); // -> { user }
  },
  deleteAvatar: () => api.delete("/me/avatar").then((r) => r.data), // -> { user }
};
