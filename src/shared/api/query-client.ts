import { ApiError, ResponseValidationError } from "./request";
import { QueryClient, isServer } from "@tanstack/react-query";
function makeClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (count, error) =>
          !isServer &&
          !(error instanceof ResponseValidationError) &&
          !(
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500 &&
            error.status !== 429
          ) &&
          count < 2,
      },
    },
  });
}
let browserClient: QueryClient | undefined;
export function getQueryClient() {
  return isServer ? makeClient() : (browserClient ??= makeClient());
}
