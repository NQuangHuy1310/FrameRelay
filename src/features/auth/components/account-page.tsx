import { KeyRound, Lock, UserRound } from "lucide-react";
import { PageHeader } from "@/shared/components/molecules/page-header";
import { PageLayout } from "@/shared/components/templates/page-layout";
import { Badge } from "@/shared/components/ui/badge";
import { AccountSection } from "./account-section";
import { ChangePasswordForm } from "./change-password-form";
import { ProfileForm } from "./profile-form";

type AccountUser = { name: string; email: string };

function ProfileDetails({ user }: { user: AccountUser }) {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className="text-sm font-medium text-foreground"
            id="account-email-label"
          >
            Email đăng nhập
          </p>
          <Badge variant="secondary" className="h-5 px-2 text-[11px]">
            Chỉ đọc
          </Badge>
        </div>
        <div
          className="flex min-h-11 items-center gap-2.5 rounded-lg border border-border bg-muted/50 px-3 text-sm text-foreground/85"
          aria-labelledby="account-email-label"
        >
          <Lock
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span className="min-w-0 wrap-anywhere">{user.email}</span>
        </div>
        <p className="text-xs text-muted-foreground">
          Email đăng nhập hiện chưa hỗ trợ thay đổi.
        </p>
      </div>
      <ProfileForm name={user.name} />
    </div>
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
      className="mx-auto w-full max-w-5xl"
      header={
        <PageHeader
          title="Thông tin cá nhân"
          description="Quản lý thông tin hiển thị và bảo mật tài khoản của bạn."
        />
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <AccountSection
          title="Hồ sơ của bạn"
          description="Thông tin hiển thị với các thành viên trong nhóm."
          icon={UserRound}
          open
        >
          <ProfileDetails user={user} />
        </AccountSection>
        <AccountSection
          id="password"
          title="Đổi mật khẩu"
          description="Cập nhật mật khẩu để bảo vệ tài khoản của bạn."
          icon={KeyRound}
          open={passwordOpen}
        >
          <ChangePasswordForm />
        </AccountSection>
      </div>
    </PageLayout>
  );
}
