import { api } from "@/api/axios";

export const membershipApi = {
  // POST /membership/applications -> { reference: 'APP-000123' }
  apply: ({ dob, branch, ...rest }) =>
    api
      .post("/membership/applications", {
        ...rest,
        date_of_birth: dob,
        branch_id: Number(branch),
      })
      .then((r) => r.data),
};
