import { redirect } from "next/navigation";
import { getShop } from "@/lib/auth";
import SignupForm from "@/components/auth/SignupForm";

export default async function SignupPage() {
  const shop = await getShop();
  if (shop) redirect("/dashboard");
  return <SignupForm />;
}
