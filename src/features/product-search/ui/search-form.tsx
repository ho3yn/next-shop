"use client";
import {
  useEffect,
  useId,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { searchProducts, productQueryKeys } from "@/entities/product";
import { Button, Form, Input, Label } from "@/shared/ui";
import { formatNumber } from "@/shared/lib/format";
import { isSearchable, normalizeSearch } from "../model/normalize";
export function SearchForm({
  initialQuery = "",
  suggestions = true,
}: {
  initialQuery?: string;
  suggestions?: boolean;
}) {
  const [value, setValue] = useState(initialQuery);
  const [debounced, setDebounced] = useState(normalizeSearch(initialQuery));
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(-1);
  const router = useRouter();
  const id = useId();
  const term = normalizeSearch(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(term), 300);
    return () => clearTimeout(timer);
  }, [term]);
  const query = useQuery({
    queryKey: productQueryKeys.search(debounced),
    queryFn: ({ signal }) => searchProducts(debounced, signal),
    enabled: suggestions && isSearchable(debounced) && expanded,
    staleTime: 60_000,
  });
  const current = term === debounced;
  const items = current ? (query.data ?? []) : [];
  const show = suggestions && expanded && isSearchable(term);
  useEffect(() => {
    if (show && active >= 0)
      document
        .getElementById(`${id}-option-${active}`)
        ?.scrollIntoView({ block: "nearest" });
  }, [show, active, id]);
  function go(q: string) {
    setExpanded(false);
    setActive(-1);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSearchable(term)) go(term);
  }
  function keyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Escape") {
      setExpanded(false);
      setActive(-1);
      return;
    }
    if (!show) return;
    if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === "Enter" && active >= 0 && items[active]) {
      e.preventDefault();
      setExpanded(false);
      router.push(`/products/${encodeURIComponent(items[active].slug)}`);
    }
  }
  return (
    <Form
      role="search"
      onSubmit={submit}
      className="relative w-full"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setExpanded(false);
          setActive(-1);
        }
      }}
    >
      <Label htmlFor={id} className="sr-only">
        جست‌وجوی محصولات
      </Label>
      <div className="flex gap-2">
        <Input
          id={id}
          name="q"
          type="search"
          role={suggestions ? "combobox" : undefined}
          autoComplete="off"
          placeholder="جست‌وجوی قطعات موتورسیکلت"
          maxLength={100}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setExpanded(true);
            setActive(-1);
          }}
          onFocus={() => setExpanded(true)}
          onKeyDown={keyDown}
          aria-expanded={suggestions ? show : undefined}
          aria-controls={show ? `${id}-results` : undefined}
          aria-autocomplete={suggestions ? "list" : undefined}
          aria-activedescendant={
            show && active >= 0 && items[active]
              ? `${id}-option-${active}`
              : undefined
          }
        />
        <Button
          type="submit"
          disabled={!isSearchable(term)}
          className="shrink-0 text-sm"
        >
          جست‌وجو
        </Button>
      </div>
      {show && (
        <div className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-card border border-border bg-surface shadow-dialog">
          <div role="status" className="px-4 py-2 text-sm text-content-muted">
            {!current || query.isFetching
              ? "در حال جست‌وجو..."
              : query.isError
                ? "دریافت نتایج ممکن نشد."
                : items.length === 0
                  ? "محصولی پیدا نشد."
                  : `${formatNumber(items.length)} نتیجه`}
          </div>
          <ul
            id={`${id}-results`}
            role="listbox"
            aria-label="پیشنهادهای جست‌وجو"
            className="max-h-80 overflow-y-auto"
          >
            {items.map((product, index) => (
              <li
                id={`${id}-option-${index}`}
                key={product.slug}
                role="option"
                aria-selected={active === index}
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() => setActive(index)}
                onClick={() => {
                  setExpanded(false);
                  router.push(`/products/${encodeURIComponent(product.slug)}`);
                }}
                className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-sm ${active === index ? "bg-surface-hover" : ""}`}
              >
                <span>{product.name}</span>
                <span className="shrink-0 text-content-muted">
                  {formatNumber(product.price)} تومان
                </span>
              </li>
            ))}
          </ul>
          <Button
            variant="ghost"
            type="submit"
            className="w-full border-t border-border px-4 py-3 text-right text-sm font-bold text-brand hover:bg-surface-hover"
          >
            مشاهده همه نتایج
          </Button>
        </div>
      )}
    </Form>
  );
}
