import { ClerkProvider, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { DitchWitchLogo } from "@/components/ditchwitch-logo";
import { Button } from "@/components/ui/button";
import "./globals.css";

export const metadata: Metadata = {
  title: "DitchWitchAR",
  description: "Industrial service intelligence platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body>
          <ThemeProvider>
            <div className="min-h-screen bg-background text-foreground">
              <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4">
                  <DitchWitchLogo />
                  <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <SignedIn>
                      <a href="/api/stripe/checkout" className="hidden md:inline-flex">
                        <Button>Pro Upgrade</Button>
                      </a>
                      <UserButton afterSignOutUrl="/" />
                    </SignedIn>
                    <SignedOut>
                      <SignInButton mode="modal">
                        <Button>Sign In</Button>
                      </SignInButton>
                    </SignedOut>
                  </div>
                </div>
              </header>
              <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
            </div>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
