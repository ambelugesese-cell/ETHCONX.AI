"use client";

import { Suspense } from "react";

export function RoutePage({ route }: { route: { options?: { component?: React.ComponentType<any> } } }) {
  const Component = route?.options?.component;
  if (!Component) return null;
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <Component />
    </Suspense>
  );
}
