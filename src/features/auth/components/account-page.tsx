import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { KeyRound, UserRound } from "lucide-react";
import { ProfileForm } from "./profile-form";
import { ChangePasswordForm } from "./change-password-form";
import { AccountSection } from "./account-section";

type AccountUser = { name: string; email: string };

function ProfileDetails({ user }: { user: AccountUser }) {
  return (
    <>
      <div className="mt-5 space-y-2">
        <p className="text-sm font-medium" id="account-email-label">
          Email đăng nhập
        </p>
        <p
          className="rounded-md border bg-muted/40 px-3 py-3 text-sm"
          aria-labelledby="account-email-label"
        >
          {user.email}
        </p>
        <p className="text-xs text-muted-foreground">
          Email đăng nhập hiện chưa hỗ trợ thay đổi.
        </p>
      </div>
      <ProfileForm name={user.name} />
    </>
  );
}

export function AccountPage({
  user,
  passwordOpen = false,
}: {
  user: AccountUser;
  passwordOpen?: boolean;
}) {
  return (
    <PageLayout
      className="mx-auto w-full max-w-6xl"
      header={
        <PageHeader
          title="Thông tin cá nhân"
          description="Quản lý thông tin hiển thị và bảo mật tài khoản của bạn."
        />
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <AccountSection title="Hồ sơ của bạn" icon={UserRound} open>
          <ProfileDetails user={user} />
        </AccountSection>
        <AccountSection
          id="password"
          title="Đổi mật khẩu"
          icon={KeyRound}
          open={passwordOpen}
        >
          <ChangePasswordForm />
        </AccountSection>
      </div>
    </PageLayout>
  );
}
