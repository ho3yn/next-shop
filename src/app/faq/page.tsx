import { FaqPage } from "@/views/info";
import { getFaq } from "@/views/info";
import { HydrateQuery } from "@/shared/api/hydrate";
import { infoQueryKeys } from "@/views/info";
export default function Page() {
  return (
    <HydrateQuery queryKey={infoQueryKeys.faq} queryFn={getFaq}>
      <FaqPage />
    </HydrateQuery>
  );
}
