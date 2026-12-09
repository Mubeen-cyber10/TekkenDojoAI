import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireAuth } from "@/components/ui";
import Chat from "./Chat";

export const metadata: Metadata = { title: "Coaching Chat" };
export default function ChatPage() {
  return <RequireAuth><Suspense><Chat /></Suspense></RequireAuth>;
}
