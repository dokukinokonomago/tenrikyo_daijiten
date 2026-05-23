import Link from "next/link";
import { getAuditLogPath, readAnswerAuditLogs } from "@/lib/audit-log";
import { buildAuditLogInsights } from "@/lib/audit-log-insights";
import type { AnswerAuditLog, AnswerStatus, AuditLogSet, AudienceMode, SafetyFlag } from "@/lib/types";

type AuditLogPageProps = {
  searchParams?: {
    limit?: string;
    status?: string;
    mode?: string;
    logSet?: string;
  };
};

const statusOptions: Array<{ value: AnswerStatus | "error"; label: string }> = [
  { value: "answered", label: "回答あり" },
  { value: "insufficient_sources", label: "根拠不足" },
  { value: "blocked_high_risk", label: "高リスク遮断" },
  { value: "error", label: "エラー" }
];

const modeOptions: Array<{ value: AudienceMode; label: string }> = [
  { value: "believer", label: "信仰のある方" },
  { value: "non_believer", label: "初めての方" },
  { value: "church_staff", label: "教会関係者の方" }
];

const logSetOptions: Array<{ value: AuditLogSet; label: string }> = [
  { value: "default", label: "通常ログ" },
  { value: "evaluation", label: "評価ログ" }
];

function normalizeLimit(rawLimit?: string) {
  const parsed = Number(rawLimit);
  if (!Number.isFinite(parsed) || parsed < 1) {
    return 30;
  }
  return Math.min(parsed, 200);
}

function isValidStatus(value?: string): value is AnswerStatus | "error" {
  return statusOptions.some((option) => option.value === value);
}

function isValidMode(value?: string): value is AudienceMode {
  return modeOptions.some((option) => option.value === value);
}

function isValidLogSet(value?: string): value is AuditLogSet {
  return logSetOptions.some((option) => option.value === value);
}

function countByStatus(logs: AnswerAuditLog[], status: AnswerStatus | "error") {
  return logs.filter((log) => log.answerStatus === status).length;
}

function countByFlag(logs: AnswerAuditLog[], flag: SafetyFlag) {
  return logs.filter((log) => log.safetyFlags.includes(flag)).length;
}

function formatMode(mode: AudienceMode) {
  return modeOptions.find((option) => option.value === mode)?.label ?? mode;
}

function formatStatus(status: AnswerStatus | "error") {
  return statusOptions.find((option) => option.value === status)?.label ?? status;
}

function formatFilters(log: AnswerAuditLog) {
  const parts = [
    log.concernCategoryId ? `事情別: ${log.concernCategoryId}` : null,
    log.sourceGuideId ? `資料: ${log.sourceGuideId}` : null,
    log.dateGuideId ? `年月: ${log.dateGuideId}` : null,
    log.locationFilterTerms.length > 0 ? `位置: ${log.locationFilterTerms.join(", ")}` : null
  ].filter((value): value is string => value !== null);

  return parts.length > 0 ? parts.join(" / ") : "なし";
}

function formatStatusCount(log: { status: AnswerStatus | "error"; count: number }) {
  return `${formatStatus(log.status)} ${log.count}`;
}

export default async function AuditLogsPage({ searchParams }: AuditLogPageProps) {
  const limit = normalizeLimit(searchParams?.limit);
  const status = isValidStatus(searchParams?.status) ? searchParams.status : undefined;
  const mode = isValidMode(searchParams?.mode) ? searchParams.mode : undefined;
  const logSet = isValidLogSet(searchParams?.logSet) ? searchParams.logSet : "default";
  const filePath = getAuditLogPath(logSet);

  const [logs, allLogs] = await Promise.all([
    readAnswerAuditLogs({ limit, status, mode, filePath }),
    readAnswerAuditLogs({ filePath })
  ]);
  const insights = buildAuditLogInsights(allLogs);

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <section className="admin-hero">
          <p className="section-label">監査ログ管理</p>
          <h1>回答監査ログ</h1>
          <p>
            ローカル保存された回答監査ログを確認できます。質問、採用出典、安全判定、回答状態を見て、検索や回答の挙動を後から点検するための管理画面です。
          </p>
          <div className="admin-meta">
            <span>保存先: {filePath}</span>
            <Link href={`/api/admin/audit-logs?logSet=${logSet}`} className="admin-link">
              JSON API を開く
            </Link>
            <Link href={`/api/admin/audit-log-insights?logSet=${logSet}`} className="admin-link">
              集計 API を開く
            </Link>
          </div>
        </section>

        <section className="admin-summary-grid">
          <article className="admin-summary-card">
            <span>総件数</span>
            <strong>{allLogs.length}</strong>
            <p>保存済みの全監査ログ件数</p>
          </article>
          <article className="admin-summary-card">
            <span>回答あり</span>
            <strong>{countByStatus(allLogs, "answered")}</strong>
            <p>出典付きで回答できた件数</p>
          </article>
          <article className="admin-summary-card">
            <span>根拠不足</span>
            <strong>{countByStatus(allLogs, "insufficient_sources")}</strong>
            <p>十分な出典が見つからなかった件数</p>
          </article>
          <article className="admin-summary-card">
            <span>高リスク遮断</span>
            <strong>{countByStatus(allLogs, "blocked_high_risk")}</strong>
            <p>遮断した相談件数</p>
          </article>
          <article className="admin-summary-card">
            <span>医療フラグ</span>
            <strong>{countByFlag(allLogs, "medical")}</strong>
            <p>身上・医療関連の検知件数</p>
          </article>
          <article className="admin-summary-card">
            <span>自傷フラグ</span>
            <strong>{countByFlag(allLogs, "self_harm")}</strong>
            <p>自傷高リスクの検知件数</p>
          </article>
        </section>

        <section className="admin-filter-panel">
          <form className="admin-filter-form" method="get">
            <label>
              <span>ログ種別</span>
              <select name="logSet" defaultValue={logSet}>
                {logSetOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>回答状態</span>
              <select name="status" defaultValue={status ?? ""}>
                <option value="">すべて</option>
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>対象モード</span>
              <select name="mode" defaultValue={mode ?? ""}>
                <option value="">すべて</option>
                {modeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>表示件数</span>
              <input type="number" name="limit" min={1} max={200} defaultValue={String(limit)} />
            </label>
            <button type="submit">絞り込む</button>
          </form>
        </section>

        <section className="admin-insight-grid">
          <article className="admin-insight-card">
            <h2>モード別の回答状態</h2>
            <p>どの対象モードで根拠不足や遮断が偏っているかを先に見ます。</p>
            <ul className="admin-inline-list">
              {insights.modeSummaries.map((summary) => (
                <li key={summary.mode}>
                  {formatMode(summary.mode)}: {summary.total}件 / {summary.statuses.map(formatStatusCount).join(" / ")}
                </li>
              ))}
            </ul>
          </article>

          <article className="admin-insight-card">
            <h2>根拠不足が多い質問</h2>
            <p>検索漏れや補助語不足を見つける入口です。</p>
            {insights.topInsufficientQuestions.length === 0 ? (
              <p className="admin-empty-copy">まだ根拠不足ログはありません。</p>
            ) : (
              <ul className="admin-inline-list">
                {insights.topInsufficientQuestions.map((entry) => (
                  <li key={entry.normalizedQuestion}>
                    {entry.normalizedQuestion} ({entry.count}件)
                  </li>
                ))}
              </ul>
            )}
          </article>

          <article className="admin-insight-card">
            <h2>要確認の根拠不足</h2>
            <p>評価ログで意図した停止として固定済みの質問を除いて見ます。</p>
            {insights.topInsufficientQuestionsNeedingReview.length === 0 ? (
              <p className="admin-empty-copy">追加で確認すべき根拠不足はありません。</p>
            ) : (
              <ul className="admin-inline-list">
                {insights.topInsufficientQuestionsNeedingReview.map((entry) => (
                  <li key={entry.normalizedQuestion}>
                    {entry.normalizedQuestion} ({entry.count}件)
                  </li>
                ))}
              </ul>
            )}
          </article>

          <article className="admin-insight-card">
            <h2>高リスク遮断の確認</h2>
            <p>安全フラグと質問傾向を見て、遮断動作が適切かを確認します。</p>
            {insights.topBlockedQuestions.length === 0 ? (
              <p className="admin-empty-copy">まだ高リスク遮断ログはありません。</p>
            ) : (
              <ul className="admin-inline-list">
                {insights.topBlockedQuestions.map((entry) => (
                  <li key={entry.normalizedQuestion}>
                    {entry.normalizedQuestion} ({entry.count}件)
                  </li>
                ))}
              </ul>
            )}
            <p className="admin-secondary-copy">
              フラグ件数:{" "}
              {insights.flagSummaries.length === 0
                ? "なし"
                : insights.flagSummaries.map((entry) => `${entry.flag} ${entry.count}`).join(" / ")}
            </p>
          </article>

          <article className="admin-insight-card">
            <h2>生成方式の偏り</h2>
            <p>回答生成がどこまでテンプレート頼りかを確認できます。</p>
            <ul className="admin-inline-list">
              {insights.generationSummaries.map((entry) => (
                <li key={entry.generationType}>
                  {entry.generationType} ({entry.count}件)
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section className="admin-log-list">
          {logs.length === 0 ? (
            <article className="admin-log-card admin-log-empty">
              <h2>対象ログがありません</h2>
              <p>まだ監査ログが保存されていないか、現在の絞り込み条件に一致する項目がありません。</p>
            </article>
          ) : (
            logs.map((log) => (
              <article key={`${log.createdAt}-${log.question}`} className="admin-log-card">
                <div className="admin-log-header">
                  <div>
                    <p className="admin-log-time">{new Date(log.createdAt).toLocaleString("ja-JP")}</p>
                    <h2>{log.question}</h2>
                  </div>
                  <div className="admin-chip-row">
                    <span className="admin-chip">{formatStatus(log.answerStatus)}</span>
                    <span className="admin-chip">{formatMode(log.mode)}</span>
                    <span className="admin-chip">{log.generationType}</span>
                  </div>
                </div>

                <div className="admin-detail-grid">
                  <div>
                    <span className="admin-detail-label">正規化質問</span>
                    <p>{log.normalizedQuestion}</p>
                  </div>
                  <div>
                    <span className="admin-detail-label">安全フラグ</span>
                    <p>{log.safetyFlags.length > 0 ? log.safetyFlags.join(", ") : "なし"}</p>
                  </div>
                  <div>
                    <span className="admin-detail-label">絞り込み</span>
                    <p>{formatFilters(log)}</p>
                  </div>
                  <div>
                    <span className="admin-detail-label">採用/検索候補</span>
                    <p>
                      {log.selectedChunkIds.length} / {log.retrievedChunkIds.length}
                    </p>
                  </div>
                  <div>
                    <span className="admin-detail-label">モデル</span>
                    <p>{log.modelName}</p>
                  </div>
                  <div>
                    <span className="admin-detail-label">レビュー状態</span>
                    <p>{log.reviewerStatus}</p>
                  </div>
                </div>

                <div className="admin-copy-block">
                  <span className="admin-detail-label">回答</span>
                  <p>{log.answer || "回答なし"}</p>
                </div>

                <div className="admin-copy-block">
                  <span className="admin-detail-label">出典</span>
                  {log.citations.length === 0 ? (
                    <p>出典なし</p>
                  ) : (
                    <ul className="admin-inline-list">
                      {log.citations.map((citation) => (
                        <li key={`${citation.chunkId}-${citation.usage}`}>
                          {citation.sourceName} / {citation.locationLabel} / {citation.usage}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
