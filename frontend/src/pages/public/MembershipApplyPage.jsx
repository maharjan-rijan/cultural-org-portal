import { useState } from "react";
import SeoHead from "@/components/common/SeoHead";
import PageHeader from "@/components/common/PageHeader";
import Section from "@/components/common/Section";
import DynamicForm from "@/features/forms/DynamicForm";
import ApplicationSuccess from "@/features/membership/ApplicationSuccess";
import FormClosedNotice from "@/features/membership/FormClosedNotice";
import { forms } from "@/features/forms/formsConfig";
import { executivePrefill } from "@/features/forms/prefill";
import { useMembershipFormStatus } from "@/api/membershipForm";
import { useAuth } from "@/store/AuthContext";

/**
 * One page for every application form.
 * /membership/apply (general, public) · /membership/apply/executive (sign-in required, see routes).
 * The general form can be closed by the chairperson (Dashboard > Membership form); the executive form is not affected.
 */
export default function MembershipApplyPage({ type = "general" }) {
  const form = forms[type];
  const { user } = useAuth();
  const [done, setDone] = useState(null);
  const status = useMembershipFormStatus();
  const closed = type === "general" && status.data && !status.data.is_open && !done;
  const checking = type === "general" && status.isPending;
  const crumbs = [
    { label: "Home", to: "/" },
    { label: "Membership", to: "/membership/apply" },
    { label: form.title },
  ];

  return (
    <>
      <SeoHead
        title={form.title}
        description="Join your community. Apply for membership online."
      />
      <PageHeader
        title={form.title}
        native={form.native}
        subtitle="राष्ट्रिय नेवा: भाषा, लिपि तथा सांस्कृतिक संरक्षण संस्था"
        crumbs={crumbs}
      />

      <Section innerClassName="flex flex-col gap-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_.8fr]">
          <div className="relative rounded-3xl border border-line bg-surface p-[clamp(20px,4vw,40px)]">
            {checking ? (
              <p role="status" className="text-muted">Loading...</p>
            ) : closed ? (
              <FormClosedNotice status={status.data} />
            ) : done ? (
              <ApplicationSuccess {...done} type={type} />
            ) : (
              <DynamicForm
                key={type}
                type={type}
                form={form}
                initial={type === 'executive' ? executivePrefill(user) : undefined}
                savedPhoto={type === 'executive' ? (user?.photo_url ?? user?.avatar_url) : undefined}
                onDone={setDone}
              />
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
