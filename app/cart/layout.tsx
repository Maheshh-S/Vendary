import ShoppingLayout from "@/modules/shopping/layout/shopping-layout";
import React from "react";

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return <ShoppingLayout>{children}</ShoppingLayout>;
}
