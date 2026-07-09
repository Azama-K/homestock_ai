import { statusClassName } from "@/lib/calculations";
import type { ItemStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: ItemStatus }) {
  return (
    <span className={`inline-flex min-w-16 items-center justify-center rounded-full px-2.5 py-1 text-xs font-bold ${statusClassName(status)}`}>
      {status}
    </span>
  );
}
