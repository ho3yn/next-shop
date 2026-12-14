import type { FooterContent } from "@/shared/api";
import { Box, FooterElement, Navigation, Text } from "@/shared/ui";
export function Footer({ data }: { data: FooterContent }) {
  return (
    <FooterElement id="about" className="border-t border-border bg-surface">
      <Box className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:justify-between">
        <Box>
          <Text className="text-lg font-black text-brand">{data.brand}</Text>
          <Text className="mt-3 text-sm leading-7 text-content-muted">
            {data.description}
          </Text>
        </Box>
        <Navigation
          label="پیوندهای پایین صفحه"
          links={data.links}
          className="flex flex-wrap gap-5 text-sm text-content-muted"
        />
      </Box>
      <Box className="mx-auto max-w-6xl border-t border-border-subtle px-5 py-5 text-xs text-content-muted">
        {data.copyright}
      </Box>
    </FooterElement>
  );
}
