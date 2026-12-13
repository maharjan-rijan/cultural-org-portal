import { useState } from "react";
import SeoHead from "@/components/common/SeoHead";
import PageHeader from "@/components/common/PageHeader";
import Section from "@/components/common/Section";
import LinkTabs from "@/components/common/LinkTabs";
import DynamicForm from "@/features/forms/DynamicForm";
import ApplicationSuccess from "@/features/membership/ApplicationSuccess";
import { formTabs, forms } from "@/features/forms/formsConfig";
import { executivePrefill } from "@/features/forms/prefill";
import { useAuth } from "@/store/AuthContext";

/**
 * One page for every application form.
 * /membership/apply (general, public) · /membership/apply/executive (sign-in required, see routes).
 */
export default function MembershipApplyPage({ type = "general" }) {
  const form = forms[type];
  const { user } = useAuth();
  const [done, setDone] = useState(null);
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
        <LinkTabs items={formTabs} label="Application forms" />
        <div className="grid gap-10 lg:grid-cols-[1.4fr_.8fr]">
          <div className="relative rounded-3xl border border-line bg-surface p-[clamp(20px,4vw,40px)]">
            {done ? (
              <ApplicationSuccess {...done} type={type} />
            ) : (
              <DynamicForm
                key={type}
                type={type}
                form={form}
                initial={
                  type === "executive" ? executivePrefill(user) : undefined
                }
                savedPhoto={
                  type === "executive"
                    ? (user?.photo_url ?? user?.avatar_url)
                    : undefined
                }
                onDone={setDone}
              />
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
