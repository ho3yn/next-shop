import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";
export const worker = setupWorker(...handlers);
let started: Promise<unknown> | undefined;
export function startMocks() {
  return (started ??= worker
    .start({ onUnhandledRequest: "bypass", quiet: true })
    .catch((error) => {
      started = undefined;
      throw error;
    }));
}
