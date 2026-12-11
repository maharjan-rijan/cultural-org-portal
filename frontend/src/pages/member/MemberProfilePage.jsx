import DashHeader from "@/components/dashboard/DashHeader";
import Panel from "@/components/dashboard/Panel";
import AvatarUploader from "@/features/dashboard/AvatarUploader";
import ProfileForm from "@/features/dashboard/ProfileForm";
import PasswordForm from "@/features/dashboard/PasswordForm";

export default function MemberProfilePage() {
  return (
    <>
      <DashHeader
        title="My profile"
        subtitle="Your photo, contact details and password."
      />
      <div className="flex max-w-[760px] flex-col gap-6">
        <Panel title="Profile photo">
          <AvatarUploader />
        </Panel>
        <Panel title="Personal details">
          <ProfileForm />
        </Panel>
        <Panel title="Change password">
          <PasswordForm />
        </Panel>
      </div>
    </>
  );
}
