import { useEffect, useRef } from "react";

// Takes keyboard and screen reader users to the first field that needs fixing
export function useFocusInvalid(error: unknown) {
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [error]);

  return form;
}
