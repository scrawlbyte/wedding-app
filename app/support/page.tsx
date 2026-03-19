"use client";

import { useSearchParams } from "next/navigation";
import SupportFeedback from "./_components/SupportFeedback";

export default function SupportPage() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const initialMode = mode === "feedback" ? "feedback" : "support";

  return <SupportFeedback initialMode={initialMode} />;
}

