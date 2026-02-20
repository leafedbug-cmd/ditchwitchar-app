"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ProUpgradeButton() {
  const [loading, setLoading] = useState(false);

  async function onUpgrade() {
    setLoading(true);
    try {
      const response = await fetch("/api/stripe/checkout", { method: "POST" });
      if (!response.ok) return;
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button onClick={onUpgrade} disabled={loading}>
      {loading ? "Loading..." : "Pro Upgrade"}
    </Button>
  );
}
