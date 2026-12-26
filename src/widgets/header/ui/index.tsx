import type { HeaderContent } from "@/shared/api";
import { Box, HeaderElement, InternalLink, Navigation } from "@/shared/ui";
import { CartLink } from "@/entities/cart";
import { SearchForm } from "@/features/product-search";
import { AuthTrigger } from "@/features/auth-modal";
export function Header({ data }: { data: HeaderContent }) {
  return (
    <HeaderElement className="border-b border-border bg-surface">
      <Box className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <InternalLink href="/" className="text-xl font-black text-brand">
          {data.brand}
        </InternalLink>
        <Box className="order-3 w-full sm:order-none sm:w-auto sm:min-w-72 sm:flex-1 sm:max-w-md">
          <SearchForm />
        </Box>
        <Navigation
          label="ناوبری اصلی"
          links={data.links}
          className="order-last flex w-full flex-wrap gap-x-6 gap-y-3 text-sm text-content-muted"
        />
        <Box className="flex items-center gap-1">
          <CartLink />
          <AuthTrigger label={data.login} />
        </Box>
      </Box>
    </HeaderElement>
  );
}
