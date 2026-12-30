"use client";
import { Route } from "@/routes/_authenticated/apps.$slug";
import { RoutePage } from "@/lib/next-route-wrapper";

export default function Page() {
  return <RoutePage route={Route} />;
}