import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { documents, getDocumentBySlug } from "@/lib/documentCatalog";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return documents.map((document) => ({ slug: document.slug }));
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const document = getDocumentBySlug(slug);
  return {
    title: document ? `${document.title} | HomeStock AI` : "資料 | HomeStock AI"
  };
}

export default async function DocumentPage({ params }: PageProps) {
  const { slug } = await params;
  const document = getDocumentBySlug(slug);
  if (!document) notFound();

  const markdown = readDocument(document.fileName);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link
          href="/docs"
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-bold text-ink/70 hover:bg-mint"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          資料一覧
        </Link>
        <Link
          href={`/readable-docs/${document.fileName}`}
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-black/10 bg-white px-4 py-2 text-sm font-bold text-ink/70 hover:bg-zinc-50"
        >
          Markdownを開く
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <article className="rounded-md border border-black/10 bg-white px-4 py-5 md:px-8 md:py-7">
        <MarkdownView markdown={markdown} />
      </article>
    </div>
  );
}

function readDocument(fileName: string): string {
  const filePath = path.join(process.cwd(), "public", "readable-docs", fileName);
  return fs.readFileSync(filePath, "utf8");
}

function MarkdownView({ markdown }: { markdown: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = markdown.split(/\r?\n/);
  let codeLines: string[] = [];
  let tableLines: string[] = [];
  let listItems: string[] = [];
  let inCode = false;

  function flushCode(index: number) {
    if (codeLines.length === 0) return;
    blocks.push(
      <pre key={`code-${index}`} className="my-4 overflow-x-auto rounded-md bg-ink p-4 text-sm leading-6 text-white">
        <code>{codeLines.join("\n")}</code>
      </pre>
    );
    codeLines = [];
  }

  function flushTable(index: number) {
    if (tableLines.length === 0) return;
    blocks.push(
      <pre key={`table-${index}`} className="my-4 overflow-x-auto rounded-md bg-zinc-50 p-4 text-sm leading-6 text-ink">
        {tableLines.join("\n")}
      </pre>
    );
    tableLines = [];
  }

  function flushList(index: number) {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`list-${index}`} className="my-3 list-disc space-y-1 pl-5 text-sm leading-7 text-ink/75">
        {listItems.map((item, itemIndex) => (
          <li key={`${item}-${itemIndex}`}>{item}</li>
        ))}
      </ul>
    );
    listItems = [];
  }

  lines.forEach((line, index) => {
    if (line.startsWith("```")) {
      flushTable(index);
      flushList(index);
      if (inCode) {
        flushCode(index);
        inCode = false;
      } else {
        inCode = true;
      }
      return;
    }

    if (inCode) {
      codeLines.push(line);
      return;
    }

    if (line.startsWith("|")) {
      flushList(index);
      tableLines.push(line);
      return;
    }

    flushTable(index);

    if (line.trim() === "") {
      flushList(index);
      return;
    }

    if (line.startsWith("# ")) {
      flushList(index);
      blocks.push(
        <h1 key={`h1-${index}`} className="mb-5 text-2xl font-bold leading-tight text-ink md:text-3xl">
          {line.replace("# ", "")}
        </h1>
      );
      return;
    }

    if (line.startsWith("## ")) {
      flushList(index);
      blocks.push(
        <h2 key={`h2-${index}`} className="mb-3 mt-8 border-t border-black/10 pt-5 text-xl font-bold leading-tight text-ink">
          {line.replace("## ", "")}
        </h2>
      );
      return;
    }

    if (line.startsWith("### ")) {
      flushList(index);
      blocks.push(
        <h3 key={`h3-${index}`} className="mb-2 mt-5 text-base font-bold leading-tight text-ink">
          {line.replace("### ", "")}
        </h3>
      );
      return;
    }

    if (line.startsWith("- ")) {
      listItems.push(line.replace("- ", ""));
      return;
    }

    flushList(index);
    blocks.push(
      <p key={`p-${index}`} className="my-2 text-sm leading-7 text-ink/75">
        {line}
      </p>
    );
  });

  flushCode(lines.length);
  flushTable(lines.length);
  flushList(lines.length);

  return <>{blocks}</>;
}
