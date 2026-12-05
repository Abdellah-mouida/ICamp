import type { ReactElement } from "react";
import { DemoHub } from "@/components/demo/demo-hub";

export const dynamic = "force-dynamic";

export default function DemoPage(): ReactElement {
  return <DemoHub />;
}
