import type { QueryClient } from "@tanstack/react-query";

export function clearPrivateCache(client: QueryClient) {
  for (const prefix of ["account", "admin", "mock-payment"]) {
    void client.cancelQueries({ queryKey: [prefix] });
    client.removeQueries({ queryKey: [prefix] });
  }
  client.getMutationCache().clear();
}
