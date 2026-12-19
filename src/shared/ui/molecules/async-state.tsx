"use client";
import { Box } from "../atoms";
import { Button, Text } from "../atoms";
export function AsyncState({
  error,
  retry,
}: {
  error?: boolean;
  retry?: () => void;
}) {
  return (
    <Box
      className="mx-auto max-w-xl p-8 text-center"
      role={error ? "alert" : "status"}
    >
      <Text>{error ? "دریافت اطلاعات ممکن نشد." : "در حال بارگذاری..."}</Text>
      {error && retry && (
        <Button className="mt-4" onClick={retry}>
          تلاش دوباره
        </Button>
      )}
    </Box>
  );
}
