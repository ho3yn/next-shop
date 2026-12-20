import type { HeaderContent } from "@/shared/api";
import { Box, HeaderElement, InternalLink, Navigation } from "@/shared/ui";
import { CartLink } from "@/entities/cart";
import { AuthModal } from "@/features/auth-modal";
export function Header({ data }: { data: HeaderContent }) {
  return (
    <HeaderElement className="border-b border-border bg-surface">
      <Box className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <InternalLink href="/" className="text-xl font-black text-brand">
          {data.brand}
        </InternalLink>
        <Navigation
          label="ناوبری اصلی"
          links={data.links}
          className="order-3 flex w-full flex-wrap gap-x-6 gap-y-3 text-sm text-content-muted sm:order-none sm:w-auto"
        />
        <Box className="flex items-center gap-1">
          <CartLink />
          <AuthModal label={data.login} />
        </Box>
      </Box>
    </HeaderElement>
  );
}
