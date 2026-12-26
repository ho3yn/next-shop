import type { ReactNode } from "react";
import { Box, Main } from "../atoms";
export function PageTemplate({
  header,
  children,
  footer,
}: {
  header: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <Box
      id="home"
      className="flex min-h-screen flex-col bg-surface-muted text-content"
    >
      {header}
      <Main className="flex-1">{children}</Main>
      {footer}
    </Box>
  );
}
