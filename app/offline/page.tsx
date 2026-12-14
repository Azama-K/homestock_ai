import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata = { title: "オフライン | HomeStock AI" };

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-black/10 bg-white p-6 text-center">
      <WifiOff className="mx-auto h-10 w-10 text-leaf" aria-hidden="true" />
      <h1 className="mt-4 text-xl font-bold text-ink">オフラインです</h1>
      <p className="mt-2 text-sm leading-6 text-ink/70">
        このページはまだ端末に保存されていません。電波のある場所で一度開くと、次からはオフラインでも表示できます。
      </p>
      <p className="mt-2 text-sm leading-6 text-ink/70">登録したデータは消えていません。通信が戻ればそのまま使えます。</p>
      <Link
        href="/"
        className="focus-ring mt-5 inline-flex rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white hover:bg-leaf/90"
      >
        ホームへ戻る
      </Link>
    </div>
  );
}
