export { getContent } from "./content";
export type {
  Content,
  HeaderContent,
  FooterContent,
  HomeContent,
  Link,
} from "./content";

export { request, ApiError, setHttpErrorObserver } from "./request";
export { adminRequest } from "./admin-request";

export { contentQueryKeys } from "./query-keys";

// Public entry points for the API segment:
// @/shared/api (requests and content), @/shared/api/hydrate (server hydration),
// @/shared/api/query-client (query client setup).
