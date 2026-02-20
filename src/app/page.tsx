import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="grid min-h-[75vh] place-items-center">
      <div className="w-full max-w-2xl rounded-3xl border border-border bg-card p-8 text-center shadow-xl">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-[#F37021]">Orange Blood Service Intelligence</p>
        <h1 className="text-4xl font-extrabold tracking-tight">DitchWitchAR SaaS Platform</h1>
        <p className="mt-4 text-zinc-700 dark:text-zinc-400">
          AI-assisted troubleshooting, service manual retrieval, and part discrepancy logging for heavy-duty field teams.
        </p>
        <div className="mt-8">
          <Link href="/dashboard">
            <Button size="lg">Enter Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
