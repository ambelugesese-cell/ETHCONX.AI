"use client";
import { Route } from "@/routes/_authenticated/apps.projects.risks-issues";
import { RoutePage } from "@/lib/next-route-wrapper";

export default function Page() {
  return <RoutePage route={Route} />;
}