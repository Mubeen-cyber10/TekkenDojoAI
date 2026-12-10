import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in" };
export default function LoginPage() {
  return <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}><LoginForm /></Suspense>;
}
