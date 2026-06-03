# 天理教AI大辞典 MVP

登録済み資料に基づく検索・相談支援WebアプリのMVPです。

現在は提供DOCXから取り込んだ原典データで動くMVP実装です。検索は JSON ベースの厳密検索に、OpenAI embeddings を使った runtime の hybrid 検索を追加しています。本番では、許諾確認済み資料、PostgreSQL + pgvector へ移行します。

## 起動

```bash
npm install
npm run dev
```

ブラウザで開く:

```text
http://localhost:3000
```

## 実装済み

- 信仰のある方 / 初めての方 / 教会関係者の方モード切替
- 質問入力
- モックRAG回答
- OpenAI APIによる任意のRAG回答生成
- OpenAI embeddings による runtime hybrid 検索
- 出典表示
- 関連用語表示
- 高リスク相談の注意表示
- ブラウザ内の簡易履歴
- `/api/ask`
- `/api/glossary`
- 資料JSON検証

## 主要資料

- `docs/SPEC.md`: 仕様書
- `docs/DATABASE_DESIGN.md`: DB設計
- `docs/MVP_TECH_PLAN.md`: MVP技術計画
- `docs/SOURCE_INGESTION.md`: 資料投入ガイド
- `docs/SEARCH_STRATEGY.md`: 検索精度改善メモ
- `docs/SAFETY_BASELINE.md`: MVP安全基準
- `docs/AUDIT_LOGGING.md`: 回答ログ・監査ログ仕様
- `docs/CONSULTATION_ANSWER_POLICY.md`: 相談支援型回答方針
- `docs/OPERATIONS_REVIEW.md`: 運用・監修レビュー手順
- `docs/EVALUATION_WORKFLOW.md`: 評価質問セット運用ルール
- `docs/PRE_RELEASE_CHECKLIST.md`: 公開前チェックリスト
- `docs/PHASE6B_REQUIREMENTS.md`: Phase 6B 要件整理
- `docs/DB_MIGRATION_BOUNDARY.md`: JSONからDB移行への境界設計
- `db/schema.sql`: PostgreSQL初期スキーマ
- `data/source-chunks.json`: MVP用資料チャンク
- `data/glossary-terms.json`: 用語辞書

## 資料検証

```bash
npm run validate:sources
```

## 検索テスト

```bash
npm run test:search
```

## DOCX原典データの取り込み

```bash
npm run import:canonical-docx
npm run validate:sources
```

取り込み元は `scripts/import-canonical-docx.ts` に定義しています。生成結果は `data/source-chunks.json`、取り込みレポートは `data/import-report.json` に出力されます。

## OpenAI RAGを有効化する場合

`.env.local` を作成し、次を設定します。

```text
OPENAI_API_KEY=...
OPENAI_ANSWER_MODEL=...
OPENAI_EMBEDDING_MODEL=...
ENABLE_OPENAI_RAG=true
```

`OPENAI_ANSWER_MODEL` は実装時点の公式OpenAIドキュメントで確認したモデル名を設定してください。未設定、または `ENABLE_OPENAI_RAG=false` の場合は、モック回答で動作します。

`OPENAI_ANSWER_MODEL` を空にした場合は `gpt-4.1-mini`、`OPENAI_EMBEDDING_MODEL` を空にした場合は `text-embedding-3-small` を既定値として使います。

### embeddings の生成

```bash
npm run create:embeddings
```

生成された embeddings は `data/runtime/source-embeddings.json` に保存されます。

### hybrid 検索テスト

```bash
npm run test:hybrid-search
```

### OpenAI 実API確認

```bash
npm run test:openai-live
```

## 注意

現時点の資料本文はローカルMVP検証用です。公開環境では、権利確認・引用範囲確認・監修確認済み資料だけを登録してください。
