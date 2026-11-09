import { redirect } from "next/navigation";

export default function PasswordPage() {
  redirect("/account?section=password#password");
}
