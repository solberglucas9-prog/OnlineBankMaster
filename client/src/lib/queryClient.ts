import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

function isHttpMethod(v: unknown): v is string {
  return typeof v === "string" && HTTP_METHODS.includes(v.toUpperCase());
}

function isUrl(v: unknown): v is string {
  return typeof v === "string" && (v.startsWith("/") || v.startsWith("http://") || v.startsWith("https://"));
}

export interface ApiRequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

// Supported call conventions (all used in this codebase):
//   apiRequest("POST", url, data)
//   apiRequest(url, "POST", data)
//   apiRequest(url, { method: "POST", body: JSON.stringify(data) })
//   apiRequest(url, data)            // defaults to POST
//   apiRequest(url)                  // defaults to GET
//   apiRequest(url, { method: "GET" })
export async function apiRequest(method: string, url: string, data?: unknown): Promise<Response>;
export async function apiRequest(url: string, method: string, data?: unknown): Promise<Response>;
export async function apiRequest(url: string, options?: ApiRequestOptions): Promise<Response>;
export async function apiRequest(url: string, data?: unknown): Promise<Response>;
export async function apiRequest(
  arg1: string,
  arg2?: unknown,
  arg3?: unknown,
): Promise<Response> {
  let method = "GET";
  let url = "";
  let data: unknown;

  if (isUrl(arg1)) {
    url = arg1;
    if (isHttpMethod(arg2)) {
      method = String(arg2).toUpperCase();
      data = arg3;
    } else if (
      arg2 !== undefined &&
      arg2 !== null &&
      typeof arg2 === "object" &&
      !Array.isArray(arg2) &&
      ("method" in (arg2 as any) || "body" in (arg2 as any))
    ) {
      const opts = arg2 as ApiRequestOptions;
      method = (opts.method || "GET").toUpperCase();
      data = opts.body;
    } else if (arg2 !== undefined) {
      method = "POST";
      data = arg2;
    } else {
      method = "GET";
    }
  } else {
    // (method, url, data)
    method = String(arg1 || "GET").toUpperCase();
    url = arg2 as string;
    data = arg3;
  }

  const hasBody = data !== undefined && data !== null && method !== "GET";
  const body =
    data === undefined || data === null
      ? undefined
      : typeof data === "string"
        ? data
        : JSON.stringify(data);

  const res = await fetch(url, {
    method,
    headers: hasBody ? { "Content-Type": "application/json" } : {},
    body: hasBody ? body : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
// The API responses in this app are not given static response types per-endpoint;
// returning `any` keeps query data usable instead of `unknown`/`{}` at every call site.
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey[0] as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      queryFn: getQueryFn({ on401: "throw" }) as QueryFunction<any>,
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
