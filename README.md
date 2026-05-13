# 天理教AI大辞典 MVP

登録済み資料に基づく検索・相談支援WebアプリのMVPです。

現在は開発用サンプル資料で動くモックRAG実装です。本番では、許諾確認済み資料、PostgreSQL + pgvector、OpenAI APIによるRAGへ差し替えます。

## 起動

### ローカルNode.jsで起動

```bash
npm install
npm run dev
```

ブラウザで開く:

```text
http://localhost:3000
```

### Dockerで起動

Docker Desktopを起動した状態で、次を実行します。

```bash
docker compose up --build
```

ブラウザで開く:

```text
http://localhost:3000
```

PostgreSQL + pgvectorも同時に起動します。ホスト側からDBへ接続する場合は次を使います。

```text
postgresql://tenrikyo:tenrikyo_password@localhost:5433/tenrikyo_ai_dictionary
```

DB初回作成時に `db/schema.sql` が自動実行されます。DBを作り直したい場合は次を実行します。

```bash
docker compose down -v
docker compose up --build
```

### VS Code Dev Containersで起動

VS Codeでこのフォルダを開き、Dev Containers拡張機能から `Reopen in Container` を選択します。

## 実装済み

- 信仰のある方 / 初めての方 / 教会関係者の方モード切替
- 質問入力
- モックRAG回答
- OpenAI APIによる任意のRAG回答生成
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
- `db/schema.sql`: PostgreSQL初期スキーマ
- `data/source-chunks.json`: MVP用資料チャンク
- `data/glossary-terms.json`: 用語辞書

## 資料検証

```bash
npm run validate:sources
```

## OpenAI RAGを有効化する場合

`.env.local` を作成し、次を設定します。

```text
OPENAI_API_KEY=...
OPENAI_ANSWER_MODEL=...
ENABLE_OPENAI_RAG=true
```

`OPENAI_ANSWER_MODEL` は実装時点の公式OpenAIドキュメントで確認したモデル名を設定してください。未設定、または `ENABLE_OPENAI_RAG=false` の場合は、モック回答で動作します。

## 注意

現時点の資料本文は開発用ダミーです。公開環境では、権利確認済み資料だけを登録してください。
