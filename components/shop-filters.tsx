'use client';

import { useRef } from 'react';

export default function ShopFilters({
  hiddenFields,
  children,
}: {
  hiddenFields: Record<string, string | undefined>;
  children: React.ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action="/shop"
      method="get"
      onSubmit={(e) => {
        e.preventDefault();
        formRef.current?.submit();
      }}
    >
      {Object.entries(hiddenFields).map(
        ([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />
      )}
      {children}
    </form>
  );
}
