"use server";

import { redirect } from "next/navigation";

export default function FeedbackPage() {
  redirect("/support?mode=feedback");
}

