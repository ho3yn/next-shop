import { QueryClient, isServer } from "@tanstack/react-query";
function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (count, error) =>
          !("status" in error && error.status === 404) && count < 2,
      },
    },
  });
}
let browserClient: QueryClient | undefined;
export function getQueryClient() {
  return isServer ? makeClient() : (browserClient ??= makeClient());
}
