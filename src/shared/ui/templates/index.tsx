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
    <Box id="home" className="min-h-screen bg-surface-muted text-content">
      {header}
      <Main>{children}</Main>
      {footer}
    </Box>
  );
}
