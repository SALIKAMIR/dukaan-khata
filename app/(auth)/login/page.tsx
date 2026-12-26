import { redirect } from "next/navigation";
import { getShop } from "@/lib/auth";
import LoginForm from "@/components/auth/LoginForm";

export default async function LoginPage() {
  const shop = await getShop();
  if (shop) redirect("/dashboard");
  return <LoginForm />;
}
