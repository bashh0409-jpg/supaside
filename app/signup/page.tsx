import AuthPage from "@/frontend/components/AuthPage";
import { AUTH_PAGE_TITLE } from "@/shared/site";

export const metadata = {
  title: AUTH_PAGE_TITLE,
  description:
    "Create your Supaside account with an email magic link or social account.",
};

export default function SignupPage() {
  return <AuthPage />;
}
