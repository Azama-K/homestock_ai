export const documents = [
  {
    slug: "overview-design",
    title: "概要設計書",
    description: "HomeStock AIの目的、コンセプト、対象ユーザー、画面構成、保存方式をまとめた資料です。",
    fileName: "overview-design.md"
  },
  {
    slug: "detailed-design",
    title: "詳細設計書",
    description: "技術構成、ディレクトリ構成、型定義、保存設計、計算設計をまとめた資料です。",
    fileName: "detailed-design.md"
  },
  {
    slug: "roadmap-and-next-steps",
    title: "ロードマップと次の作業",
    description: "追加したい機能をおすすめ順に並べ、Vercel URL追記やSupabase移行準備を具体化した資料です。",
    fileName: "roadmap-and-next-steps.md"
  },
  {
    slug: "supabase-migration-plan",
    title: "Supabase移行準備",
    description: "Supabaseのテーブル設計、RLS方針、移行手順、次に必要な情報をまとめた資料です。",
    fileName: "supabase-migration-plan.md"
  },
  {
    slug: "technology-explainer",
    title: "技術説明書",
    description: "Next.js、Vercel、Supabase、Cloudflareなど、このアプリを説明するための技術メモです。",
    fileName: "technology-explainer.md"
  }
] as const;

export type DocumentSlug = (typeof documents)[number]["slug"];

export function getDocumentBySlug(slug: string) {
  return documents.find((document) => document.slug === slug);
}
