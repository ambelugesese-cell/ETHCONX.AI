"use client";

import React, { useMemo } from "react";
import NextLink from "next/link";
import {
  useParams as useNextParams,
  usePathname,
  useRouter as useNextRouter,
  useSearchParams,
} from "next/navigation";

export type ErrorComponentProps = {
  error: Error;
  reset: () => void;
};

type LinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to?: string;
  href?: string;
  params?: Record<string, string>;
  search?: Record<string, unknown>;
  activeProps?: { className?: string };
  inactiveProps?: { className?: string };
  activeOptions?: { exact?: boolean };
};

function interpolateTo(to = "/", params?: Record<string, string>, search?: Record<string, unknown>) {
  let path = to;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      path = path.replace(`$${k}`, encodeURIComponent(String(v)));
    }
  }
  if (search && Object.keys(search).length > 0) {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(search)) {
      if (v !== undefined && v !== null) sp.set(k, String(v));
    }
    const qs = sp.toString();
    if (qs) path += (path.includes("?") ? "&" : "?") + qs;
  }
  return path;
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  ({ to, href, params, search, activeProps, inactiveProps, className, children, ...rest }, ref) => {
    const pathname = usePathname();
    const resolved = interpolateTo(href ?? to ?? "/", params, search);
    const isActive = pathname === resolved || (resolved !== "/" && pathname?.startsWith(resolved));
    const mergedClass = [
      className,
      isActive ? activeProps?.className : inactiveProps?.className,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <NextLink ref={ref} href={resolved} className={mergedClass || undefined} {...rest}>
        {children}
      </NextLink>
    );
  },
);
Link.displayName = "Link";

export function useNavigate() {
  const router = useNextRouter();
  return (opts: { to: string; params?: Record<string, string>; search?: Record<string, unknown>; replace?: boolean }) => {
    const url = interpolateTo(opts.to, opts.params, opts.search);
    if (opts.replace) {
      router.replace(url);
    } else {
      router.push(url);
    }
  };
}

export function useParams<T = Record<string, string>>(_opts?: unknown): T {
  return (useNextParams() ?? {}) as T;
}

export function useSearch<T = Record<string, string>>(_opts?: unknown): T {
  const sp = useSearchParams();
  return useMemo(() => {
    const obj: Record<string, string> = {};
    sp?.forEach((v, k) => {
      obj[k] = v;
    });
    return obj as T;
  }, [sp]);
}

export function useRouter() {
  const router = useNextRouter();
  return {
    invalidate: () => router.refresh(),
    navigate: (opts: { to: string; params?: Record<string, string>; search?: Record<string, unknown> }) => {
      router.push(interpolateTo(opts.to, opts.params, opts.search));
    },
    history: {
      back: () => router.back(),
    },
  };
}

export function useRouterState<T = { location: { pathname: string } }>(opts?: {
  select?: (s: { location: { pathname: string } }) => T;
}): T {
  const pathname = usePathname() ?? "/";
  const state = useMemo(() => ({ location: { pathname } }), [pathname]);
  return opts?.select ? opts.select(state) : (state as unknown as T);
}

export function Outlet({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}

export function redirect(opts: { to: string }) {
  return new Error(`REDIRECT:${opts.to}`);
}

export function isRedirect(err: unknown): boolean {
  return err instanceof Error && err.message.startsWith("REDIRECT:");
}

export function notFound() {
  return new Error("NOT_FOUND");
}

export function createFileRoute(_path: string) {
  return (options: {
    head?: () => unknown;
    ssr?: boolean;
    beforeLoad?: () => Promise<unknown> | unknown;
    component?: React.ComponentType<any>;
  }) => ({
    options,
    useParams: () => useParams(),
    useSearch: () => useSearch(),
  });
}

export function createRootRouteWithContext<_T>() {
  return (options: Record<string, unknown>) => ({ options });
}

export function HeadContent() {
  return null;
}

export function Scripts() {
  return null;
}
