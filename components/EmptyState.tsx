import Link from "next/link";

export function EmptyState({
  title,
  message,
  href,
  actionLabel
}: {
  title: string;
  message: string;
  href?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-md border border-dashed border-black/20 bg-white p-6 text-center">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-ink/65">{message}</p>
      {href && actionLabel ? (
        <Link href={href} className="focus-ring mt-4 inline-flex rounded-md bg-leaf px-4 py-2 text-sm font-bold text-white hover:bg-leaf/90">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}
