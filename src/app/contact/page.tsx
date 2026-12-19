import { ContactPage } from "@/views/info";
import { getContact } from "@/views/info";
import { HydrateQuery } from "@/shared/api/hydrate";
import { queryKeys } from "@/shared/api/query-keys";
export default function Page() {
  return (
    <HydrateQuery queryKey={queryKeys.contact} queryFn={getContact}>
      <ContactPage />
    </HydrateQuery>
  );
}
