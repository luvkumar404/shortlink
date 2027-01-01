import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { clerkConfigured } from "@/lib/clerk";
import { db } from "@/lib/db";
import Dashboard from "../dashboard";

export const metadata = { title: "Your links | Shortlink" };

export default async function DashboardPage() {
  await connection();
  if (!clerkConfigured) redirect("/");
  const { userId } = await auth();
  if (!userId) redirect("/");

  const links = await db.link.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
    select: { id: true, url: true, code: true, clicks: true, createdAt: true },
  });

  return (
    <ClerkProvider afterSignOutUrl="/">
      <Dashboard links={links} />
    </ClerkProvider>
  );
}
