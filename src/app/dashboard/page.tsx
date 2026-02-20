import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { DashboardChat } from "@/components/dashboard-chat";
import { getOrCreateCurrentUser } from "@/lib/user";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const user = await getOrCreateCurrentUser();

  if (!user) {
    redirect("/");
  }

  return <DashboardChat initialUsage={user.messageCount} isPro={user.isPro} />;
}
