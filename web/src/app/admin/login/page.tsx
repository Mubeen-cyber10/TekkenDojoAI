import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Admin Login" };
export default function AdminLoginPage() {
  return (
    <>
      <div className="absolute left-4 top-4 z-50 md:left-6"><Link href="/" className="font-cond text-sm font-bold uppercase tracking-widest text-muted hover:text-ember">← Back to site</Link></div>
      <Suspense fallback={<div className="min-h-[100svh]" aria-hidden="true" />}><LoginForm admin /></Suspense>
    </>
  );
}
