import Link from "next/link";
import { BookOpen, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { documents } from "@/lib/documentCatalog";

export default function DocsPage() {
  return (
    <div>
      <PageHeader
        title="資料"
        description="設計書、ロードマップ、技術説明書をスマホでも読めるようにまとめています。"
      />

      <div className="grid gap-3 md:grid-cols-2">
        {documents.map((document) => (
          <section key={document.slug} className="rounded-md border border-black/10 bg-white p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-mint text-leaf">
                <BookOpen className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-ink">{document.title}</h2>
                <p className="mt-1 text-sm leading-6 text-ink/65">{document.description}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/docs/${document.slug}`}
                className="focus-ring rounded-md bg-leaf px-4 py-2 text-sm font-bold text-white hover:bg-leaf/90"
              >
                読む
              </Link>
              <Link
                href={`/readable-docs/${document.fileName}`}
                className="focus-ring inline-flex items-center gap-2 rounded-md border border-black/10 px-4 py-2 text-sm font-bold text-ink/70 hover:bg-zinc-50"
              >
                Markdown
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
