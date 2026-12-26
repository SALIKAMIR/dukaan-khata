import { redirect } from "next/navigation";
import { getShop } from "@/lib/auth";

export default async function HomePage() {
  const shop = await getShop();
  redirect(shop ? "/dashboard" : "/login");
}
