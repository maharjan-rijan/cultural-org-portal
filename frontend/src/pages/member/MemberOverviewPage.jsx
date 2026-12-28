import CalendarWidget from "@/features/calendar/CalendarWidget";
import { useAuth } from "@/store/AuthContext";
import DashHeader from "@/components/dashboard/DashHeader";
import Panel from "@/components/dashboard/Panel";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Button from "@/components/ui/Button";
import MembershipCard from "@/features/membership/MembershipCard";

/** "My membership": now a page in the sidebar (no separate member dashboard). */
export default function MemberOverviewPage() {
  const { user } = useAuth();
  const isMember = !!user?.member_no;

  return (
    <>
      <DashHeader
        title={`Namaste, ${user?.name ?? ""}`}
        subtitle="Your membership at a glance."
      />

      {isMember ? (
        <div className="grid gap-6 xl:grid-cols-[auto_1fr]">
          <MembershipCard user={user} />
          <Panel title="Membership" className="max-w-[560px] self-start">
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted">Member number</dt>
                <dd className="font-head text-2xl font-bold">
                  {user.member_no}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Status</dt>
                <dd>
                  <StatusBadge
                    status={
                      user.membership === "expired" ? "expired" : user.status
                    }
                  />
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Branch</dt>
                <dd className="font-semibold">{user.branch?.name ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Valid until</dt>
                <dd className="font-semibold">
                  {user.membership_expires_at ?? "-"}
                </dd>
              </div>
            </dl>
            <Button
              to="/member/profile"
              size="md"
              variant="outline"
              className="mt-5"
            >
              Update my details
            </Button>
          </Panel>
        </div>
      ) : user?.application_status === "pending" ? (
        <Panel title="Application under review" className="max-w-[640px]">
          <p className="text-muted">
            Your membership application was received. Your branch admin will
            review it. Your ID card appears here after approval.
          </p>
        </Panel>
      ) : (
        <Panel title="You are not a member yet" className="max-w-[640px]">
          <p className="mb-4 text-muted">
            Fill up the membership form. When your branch admin approves it,
            your membership ID card appears here.
          </p>
          <Button to="/membership/apply" size="md">
            Fill membership form
          </Button>
        </Panel>
      )}
      <div className="flex flex-col gap-6 mt-6">
        <Panel title="Calender">
          <CalendarWidget />
        </Panel>
      </div>
    </>
  );
}
