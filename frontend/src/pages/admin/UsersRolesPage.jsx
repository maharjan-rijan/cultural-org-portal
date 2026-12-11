import { useState } from "react";
import DashHeader from "@/components/dashboard/DashHeader";
import DataTable from "@/components/dashboard/DataTable";
import SelectField from "@/components/form/SelectField";
import { useAuth } from "@/store/AuthContext";
import { ROLE_LABELS, STAFF_ROLES } from "@/config/permissions";
import { users as initial } from "@/features/dashboard/dashboardData";

const roleOptions = [
  ...STAFF_ROLES.filter((r) => r !== "super-admin"),
  "member",
].map((r) => ({ value: r, label: ROLE_LABELS[r] }));

export default function UsersRolesPage() {
  const { user: me } = useAuth();
  // The signed-in person is not listed: nobody changes their own role or status here.
  const [rows, setRows] = useState(() =>
    initial.filter((u) => u.id !== me?.id && u.email !== me?.email),
  ); // later: GET /admin/users (the API already leaves you out)
  const setRole = (id, role) =>
    setRows((rs) => rs.map((u) => (u.id === id ? { ...u, role } : u)));

  return (
    <>
      <DashHeader
        title="Users and roles"
        subtitle="Give each staff member only the access they need."
      />
      <DataTable
        caption="Users and roles"
        rows={rows}
        columns={[
          { key: "name", header: "Name" },
          { key: "email", header: "Email" },
          {
            key: "role",
            header: "Role",
            className: "min-w-[220px]",
            render: (u) => (
              <SelectField
                label={`Role for ${u.email}`}
                value={u.role}
                onChange={(r) => setRole(u.id, r)}
                options={roleOptions}
                className="[&>label]:sr-only"
              />
            ),
          },
        ]}
      />
    </>
  );
}
