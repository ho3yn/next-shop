import type { ReactNode } from "react";
import { Box } from "../atoms";
export function DialogHeader({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <Box className="flex items-center justify-between gap-4">
      {title}
      {children}
    </Box>
  );
}
