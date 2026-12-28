import { formatNumber } from "@/shared/lib/format";
import { Box, Button, Nav, Text } from "../atoms";
export function Pagination({
  page,
  pages,
  onPageChange,
}: {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <Nav aria-label="صفحه‌بندی" className="mt-6">
      <Box className="flex items-center gap-4">
        <Button
          variant="ghost"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          قبلی
        </Button>
        <Text aria-live="polite">
          صفحه {formatNumber(page)} از {formatNumber(pages)}
        </Text>
        <Button
          variant="ghost"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
        >
          بعدی
        </Button>
      </Box>
    </Nav>
  );
}
