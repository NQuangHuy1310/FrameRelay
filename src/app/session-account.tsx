import { headers } from "next/headers";
import { getSession } from "@/features/auth/server/session";
import { UserDropdown } from "@/features/auth/components/user-dropdown";

export async function SessionAccount() {
  const session = await getSession(await headers());
  return session ? (
    <UserDropdown
      key={session.user.id}
      user={{ name: session.user.name, email: session.user.email }}
    />
  ) : null;
}
