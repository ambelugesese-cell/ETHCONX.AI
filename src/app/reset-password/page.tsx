"use client";
import { Route } from "@/routes/reset-password";
import { RoutePage } from "@/lib/next-route-wrapper";

export default function Page() {
  return <RoutePage route={Route} />;
}