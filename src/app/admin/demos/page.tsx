"use client";
import { Route } from "@/routes/_authenticated/admin.demos";
import { RoutePage } from "@/lib/next-route-wrapper";

export default function Page() {
  return <RoutePage route={Route} />;
}