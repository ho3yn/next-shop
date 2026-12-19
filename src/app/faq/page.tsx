import { FaqPage } from "@/views/info";
import { getFaq } from "@/views/info";
import { HydrateQuery } from "@/shared/api/hydrate";
import { queryKeys } from "@/shared/api/query-keys";
export default function Page() {
  return (
    <HydrateQuery queryKey={queryKeys.faq} queryFn={getFaq}>
      <FaqPage />
    </HydrateQuery>
  );
}
