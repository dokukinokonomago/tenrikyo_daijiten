import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpenText } from "lucide-react";
import { sourceChunks } from "@/lib/sample-data";

type SourcePageProps = {
  params: {
    chunkId: string;
  };
};

const restrictedFullTextSources = new Set(["天理教教典"]);

function trimForDisplay(text: string, maxLength = 360) {
  const normalized = text.replace(/\s+/g, " ").trim();
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength)}...` : normalized;
}

export default function SourcePage({ params }: SourcePageProps) {
  const chunk = sourceChunks.find((item) => item.id === decodeURIComponent(params.chunkId));

  if (!chunk) {
    notFound();
  }

  const restrictFullText = restrictedFullTextSources.has(chunk.sourceName);
  const displayText = restrictFullText ? trimForDisplay(chunk.text) : chunk.text;

  return (
    <main className="source-page">
      <div className="source-page-inner">
        <Link className="source-back-link" href="/">
          <ArrowLeft size={18} />
          質問画面へ戻る
        </Link>

        <section className="source-detail-panel">
          <div className="source-detail-heading">
            <BookOpenText size={24} />
            <div>
              <p className="section-label">参考出典</p>
              <h1>{chunk.sourceName}</h1>
            </div>
          </div>

          <dl className="source-meta-grid">
            <div>
              <dt>位置</dt>
              <dd>{chunk.locationLabel}</dd>
            </div>
            <div>
              <dt>版</dt>
              <dd>{chunk.edition}</dd>
            </div>
            <div>
              <dt>チャンクID</dt>
              <dd>{chunk.id}</dd>
            </div>
          </dl>

          <div className="source-text-block">
            <h2>本文・要約</h2>
            <p>{chunk.summary}</p>
          </div>

          <div className="source-text-block">
            <h2>{restrictFullText ? "登録本文（一部）" : "登録本文"}</h2>
            <p>{displayText}</p>
            {restrictFullText ? (
              <p className="source-note">
                この資料は公開前の引用範囲・本文表示量の確認が必要なため、詳細ページでも本文を一部表示に留めています。
              </p>
            ) : null}
          </div>

          <div className="source-keywords">
            {chunk.keywords.map((keyword) => (
              <span key={keyword}>{keyword}</span>
            ))}
          </div>

          <p className="source-note">
            このページはMVP用の登録済み資料確認画面です。公開前には、利用許諾・引用範囲・監修確認が必要です。
          </p>
        </section>
      </div>
    </main>
  );
}
