import { AboutPage } from "@/views/info";
import { getAbout } from "@/views/info";
import { HydrateQuery } from "@/shared/api/hydrate";
import { queryKeys } from "@/shared/api/query-keys";
export default function Page() {
  return (
    <HydrateQuery queryKey={queryKeys.about} queryFn={getAbout}>
      <AboutPage />
    </HydrateQuery>
  );
}
