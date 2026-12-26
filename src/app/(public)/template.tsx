"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

export default function PublicTemplate({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return <div className="page-fade">{children}</div>;
}
