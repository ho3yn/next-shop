import { ContactPage } from "@/views/info";
import { getContact } from "@/views/info";
import { HydrateQuery } from "@/shared/api/hydrate";
import { infoQueryKeys } from "@/views/info";
export default function Page() {
  return (
    <HydrateQuery queryKey={infoQueryKeys.contact} queryFn={getContact}>
      <ContactPage />
    </HydrateQuery>
  );
}
