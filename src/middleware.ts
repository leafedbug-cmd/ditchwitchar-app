import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/api/chat(.*)", "/api/stripe/checkout(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  if (isProtectedRoute(request)) {
    await auth.protect();
  }

  if (request.nextUrl.pathname.startsWith("/api/chat")) {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (supabaseUrl && serviceKey) {
      const usageCheck = await fetch(
        `${supabaseUrl}/rest/v1/users?select=message_count,is_pro&clerk_user_id=eq.${encodeURIComponent(userId)}&limit=1`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
          cache: "no-store",
        },
      );

      if (usageCheck.ok) {
        const payload = (await usageCheck.json()) as Array<{ message_count: number; is_pro: boolean }>;
        const current = payload?.[0];

        if (current && !current.is_pro && current.message_count >= 5) {
          return NextResponse.json(
            { error: "Free tier limit reached. Upgrade to Unlimited Service Access." },
            { status: 402 },
          );
        }
      }
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
