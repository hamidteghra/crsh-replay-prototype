import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

async function Inner({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return <LoginForm next={safeNext} />;
}

export default function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <Suspense fallback={null}><Inner searchParams={searchParams} /></Suspense>;
}
