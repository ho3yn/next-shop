import { AboutPage } from "@/views/info";
import { getAbout } from "@/views/info";
import { HydrateQuery } from "@/shared/api/hydrate";
import { infoQueryKeys } from "@/views/info";
export default function Page() {
  return (
    <HydrateQuery queryKey={infoQueryKeys.about} queryFn={getAbout}>
      <AboutPage />
    </HydrateQuery>
  );
}
