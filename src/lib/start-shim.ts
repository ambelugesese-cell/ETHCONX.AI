import { demoServerFn } from "./demo-fn";

export function useServerFn<T extends (...args: any[]) => any>(fn: T): T {
  return fn;
}

export const createServerFn = demoServerFn;

export function createMiddleware(_opts?: unknown) {
  const chain = {
    client: (fn: any) => fn,
    server: (fn: any) => fn,
  };
  return chain;
}
