"use client";

import { useMemo, useState } from "react";
import { Bot, Folder, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type DashboardChatProps = {
  initialUsage: number;
  isPro: boolean;
};

const SERVICE_FOLDERS = ["Auger Boring", "HDD", "Trenchless", "Vac Systems", "Plows", "Attachments"];

export function DashboardChat({ initialUsage, isPro }: DashboardChatProps) {
  const [usage, setUsage] = useState(initialUsage);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);

  const percentage = useMemo(() => Math.min((usage / 5) * 100, 100), [usage]);

  async function sendMessage() {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    if (!isPro && usage >= 5) {
      setPaywallOpen(true);
      return;
    }

    const nextUserMessage: ChatMessage = { role: "user", content: trimmed };
    setMessages((prev) => [...prev, nextUserMessage]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, threadId }),
      });

      if (response.status === 402) {
        setPaywallOpen(true);
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const data = await response.json();
      setThreadId(data.threadId);
      setUsage(data.messageCount);
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Service assistant is temporarily unavailable. Please retry." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function startCheckout() {
    const response = await fetch("/api/stripe/checkout", { method: "POST" });
    if (!response.ok) return;

    const data = await response.json();
    if (data.url) {
      window.location.href = data.url;
    }
  }

  return (
    <div className="grid min-h-[calc(100vh-5rem)] gap-4 md:grid-cols-[300px_1fr]">
      <Card className="flex h-full flex-col p-4">
        <div className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Service Manuals</div>
        <div className="space-y-2">
          {SERVICE_FOLDERS.map((folder) => (
            <button
              key={folder}
              className="flex w-full items-center gap-2 rounded-xl border border-zinc-300 bg-zinc-100/60 px-3 py-2 text-left text-sm text-zinc-800 transition hover:border-[#F37021]/70 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              <Folder className="size-4 text-[#F37021]" />
              {folder}
            </button>
          ))}
        </div>

        <div className="mt-8 space-y-2 rounded-xl border border-zinc-300 bg-zinc-100/70 p-3 dark:border-zinc-800 dark:bg-zinc-900/70">
          <div className="text-xs uppercase tracking-[0.18em] text-zinc-400">Usage</div>
          <Progress value={isPro ? 100 : percentage} />
          <p className="text-sm text-zinc-700 dark:text-zinc-300">
            {isPro ? "Pro: Unlimited Service Access" : `${usage}/5 free messages used`}
          </p>
          {!isPro && (
            <Button className="w-full" onClick={startCheckout}>
              Pro Upgrade
            </Button>
          )}
        </div>
      </Card>

      <Card className="flex flex-col p-4">
        <div className="mb-3 flex items-center gap-2 border-b border-zinc-300 pb-3 text-sm text-zinc-600 dark:border-zinc-800 dark:text-zinc-300">
          <Bot className="size-4 text-[#F37021]" />
          DitchWitchAR Service Assistant
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-zinc-300 bg-zinc-100/60 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
          {messages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-400 bg-zinc-100/30 p-4 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900/30 dark:text-zinc-400">
              Ask troubleshooting, service, or parts questions by equipment family.
            </div>
          ) : (
            messages.map((message, index) => (
              <div key={`${message.role}-${index}`} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "border border-zinc-500 bg-zinc-800 text-zinc-100 dark:border-zinc-700 dark:bg-zinc-900"
                      : "border border-[#F37021]/50 bg-zinc-200/60 text-zinc-900 dark:bg-zinc-900/70 dark:text-zinc-100"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))
          )}
          {loading && <div className="text-sm text-zinc-500">Thinking...</div>}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ask about parts, diagnostics, maintenance..."
          />
          <Button size="icon" onClick={sendMessage} disabled={loading}>
            <Send className="size-4" />
          </Button>
        </div>
      </Card>

      <Dialog open={paywallOpen} onOpenChange={setPaywallOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upgrade to Unlimited Service Access</DialogTitle>
            <DialogDescription>
              You have reached the free tier limit. Go Pro to continue using the DitchWitchAR assistant without limits.
            </DialogDescription>
          </DialogHeader>
          <Button className="mt-4 w-full" onClick={startCheckout}>
            Continue to Stripe Checkout
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
