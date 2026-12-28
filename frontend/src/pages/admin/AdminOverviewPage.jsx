import CalendarWidget from "@/features/calendar/CalendarWidget";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/store/AuthContext";
import { can, roleLabel } from "@/config/permissions";
import { adminApi, errorText } from "@/api/admin";
import DashHeader from "@/components/dashboard/DashHeader";
import Panel from "@/components/dashboard/Panel";
import StatCard from "@/components/dashboard/StatCard";
import BarChart from "@/components/dashboard/BarChart";
import DataTable from "@/components/dashboard/DataTable";
import StatusBadge from "@/components/dashboard/StatusBadge";
import MembershipCardPortrait from "@/features/membership/MembershipCardPortrait";
import Section from "@/components/common/Section";

const quick = [
  {
    permission: "applications.review",
    label: "Applications",
    to: "/admin/applications",
  },
  { permission: "members.view", label: "Browse members", to: "/admin/members" },
  {
    permission: "positions.review",
    label: "Positions",
    to: "/admin/positions",
  },
  {
    permission: "branch.update",
    label: "Edit branch details",
    to: "/admin/branch",
  },
  {
    permission: "posts.manage",
    label: "News and content",
    to: "/admin/content",
  },
  { permission: "users.manage", label: "Users and roles", to: "/admin/users" },
];

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["summary"],
    queryFn: adminApi.summary,
  });
  const actions = quick.filter((q) => can(user, q.permission));

  const cards = data
    ? [
        {
          permission: "members.view",
          label: "Members",
          value: data.members,
          icon: "users",
          note: `${data.active_members} active`,
        },
        {
          permission: "applications.review",
          label: "Pending applications",
          value: data.pending_applications,
          icon: "clipboard",
          note: "Waiting for the membership officer",
        },
        {
          permission: "positions.review",
          label: "Pending nominations",
          value: data.pending_positions,
          icon: "badge",
          note: "Waiting for the admin",
        },
        {
          permission: "positions.review",
          label: "Office holders",
          value: data.active_positions,
          icon: "shield",
          note: "Current appointments",
        },
      ].filter((c) => can(user, c.permission))
    : [];

  return (
    <>
      <DashHeader
        title={`Welcome, ${user?.name ?? ""}`}
        subtitle={`Signed in as ${roleLabel(user)}${data ? ` · ${data.scope.label}` : ""}`}
      />

      {isPending && (
        <p role="status" className="text-muted">
          Loading...
        </p>
      )}
      {isError && (
        <p role="alert" className="font-semibold text-link">
          {errorText(error)}
        </p>
      )}

      {data && (
        <>
          {cards.length > 0 && (
            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {cards.map((c) => (
                <StatCard key={c.label} {...c} />
              ))}
            </div>
          )}
          <div className="flex flex-col gap-6">
            <Panel title="Calender">
              <CalendarWidget />
            </Panel>
          </div>
          {/* Row 1: portrait ID card (links to the Membership page) next to Quick actions */}
          <div className="mb-6 mt-6 grid items-start gap-6 md:grid-cols-[auto_1fr]">
            {user?.member_no && <MembershipCardPortrait user={user} />}
            <Panel title="Quick actions">
              {actions.length ? (
                <ul className="grid gap-1 sm:grid-cols-1">
                  {actions.map((a) => (
                    <li key={a.to}>
                      <Link
                        to={a.to}
                        className="flex min-h-11 items-center rounded-xl px-3 font-semibold hover:bg-soft"
                      >
                        {a.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No actions for your role yet.</p>
              )}
            </Panel>
          </div>

          {/* Full width */}
          <div className="flex flex-col gap-6">
            {data.by_branch.length > 0 && (
              <Panel title="Members by branch">
                <BarChart
                  data={data.by_branch.map((b) => ({
                    label: b.name.replace(" Branch", "").slice(0, 6),
                    value: b.members,
                  }))}
                  title="Members by branch"
                />
              </Panel>
            )}
            {can(user, "applications.review") && (
              <Panel
                title="Latest applications"
                action={{ to: "/admin/applications", label: "View all" }}
              >
                <DataTable
                  caption="Latest membership applications"
                  rows={data.latest_applications}
                  empty="No applications yet."
                  columns={[
                    { key: "name", header: "Applicant" },
                    {
                      key: "branch",
                      header: "Branch",
                      render: (r) => r.branch?.name ?? "-",
                    },
                    {
                      key: "status",
                      header: "Status",
                      render: (r) => <StatusBadge status={r.status} />,
                    },
                  ]}
                />
              </Panel>
            )}
          </div>
        </>
      )}
    </>
  );
}
