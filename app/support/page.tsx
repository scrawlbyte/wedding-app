"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SupportFeedback from "./_components/SupportFeedback";

function SupportPageInner() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const initialMode = mode === "feedback" ? "feedback" : "support";

  return <SupportFeedback initialMode={initialMode} />;
}

export default function SupportPage() {
  return (
    <Suspense fallback={null}>
      <SupportPageInner />
    </Suspense>
  );
}

