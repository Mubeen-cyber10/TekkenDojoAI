import type { Metadata } from "next";
import { Suspense } from "react";
import SignupForm from "@/components/auth/SignupForm";

export const metadata: Metadata = { title: "Sign up" };
export default function SignupPage() {
  return <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}><SignupForm /></Suspense>;
}
