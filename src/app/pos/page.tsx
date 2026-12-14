import { Suspense } from "react";
import { PosWorkspace } from "@/components/pos/PosWorkspace";

export default function PosPage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>Loading Staff POS…</div>}>
      <PosWorkspace />
    </Suspense>
  );
}
