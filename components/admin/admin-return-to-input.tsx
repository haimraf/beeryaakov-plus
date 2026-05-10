"use client";

import { usePathname, useSearchParams } from "next/navigation";

export default function AdminReturnToInput() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const returnTo = query ? `${pathname}?${query}` : pathname;

  return <input type="hidden" name="return_to" value={returnTo} />;
}
