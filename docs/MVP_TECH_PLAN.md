# 天理教AI大辞典 MVP技術計画 v1.0

作成日: 2026-05-09  
対象: MVP実装前の技術方針

---

## 1. MVPの実装ゴール

最初のMVPでは、次を動く状態にする。

- 質問入力
- 信仰のある方 / はじめての方 / 教会関係者の方モード切替
- 登録済み資料検索
- 出典付き回答
- 根拠不足時の回答不能
- 用語辞書による表記ゆれ補正
- 会話履歴
- 回答ログ

MVPでは、音声、子どもモード、教会長モード、承認ワークフロー、本格的な管理権限は作らない。

---

## 2. 推奨技術スタック

### 2.1 フロントエンド / バックエンド

Next.jsを推奨する。

理由:

- 画面とAPIを同じプロジェクトで作れる
- MVPの速度が出る
- Vercelへ配置しやすい
- ReactベースでUI改善しやすい
- API routes / server actionsでRAG処理を組み込みやすい

### 2.2 言語

TypeScriptを使う。

理由:

- APIレスポンス、DB型、AI出力形式のズレを減らせる
- RAGのように境界が多い処理でバグを見つけやすい

### 2.3 DB

PostgreSQL + pgvectorを使う。

MVP候補:

- Supabase
- Neon
- ローカルPostgreSQL

最初の開発ではSupabaseまたはローカルPostgreSQLが扱いやすい。

### 2.4 ORM / DBアクセス

Prismaを推奨する。

理由:

- スキーマ管理しやすい
- TypeScriptとの相性がよい
- 管理画面を後で作りやすい

注意:

- pgvector型はPrisma単体で扱いにくい場合がある
- ベクトル検索部分だけSQLを直接実行してよい

### 2.5 AI API

OpenAI APIを使う。

用途:

- 質問の安全性分類
- embedding作成
- RAG回答生成
- 必要に応じた要約補助

### 2.6 UI

Tailwind CSSを推奨する。

UI方針:

- 白基調
- 大きめの文字
- 静かで読みやすい
- 出典を本文近くに表示
- モード切替を明確に表示

コンポーネントライブラリは、MVPでは最小限にする。必要ならshadcn/uiを採用する。

---

## 3. 推奨ディレクトリ構成

```text
.
├── docs/
│   ├── SPEC.md
│   ├── DATABASE_DESIGN.md
│   └── MVP_TECH_PLAN.md
├── app/
│   ├── page.tsx
│   ├── ask/
│   │   └── page.tsx
│   ├── history/
│   │   └── page.tsx
│   └── api/
│       ├── ask/
│       │   └── route.ts
│       ├── conversations/
│       │   └── route.ts
│       ├── sources/
│       │   └── [chunkId]/
│       │       └── route.ts
│       └── glossary/
│           └── route.ts
├── components/
│   ├── ModeToggle.tsx
│   ├── QuestionForm.tsx
│   ├── AnswerView.tsx
│   ├── CitationList.tsx
│   └── SafetyNotice.tsx
├── lib/
│   ├── ai/
│   │   ├── embeddings.ts
│   │   ├── prompts.ts
│   │   ├── safety.ts
│   │   └── answer.ts
│   ├── rag/
│   │   ├── normalizeQuestion.ts
│   │   ├── retrieve.ts
│   │   ├── rerank.ts
│   │   └── buildContext.ts
│   ├── db/
│   │   ├── prisma.ts
│   │   └── vectorSearch.ts
│   └── glossary/
│       └── applyGlossary.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
└── scripts/
    ├── ingest-sources.ts
    └── create-embeddings.ts
```

---

## 4. API実装順序

### Step 1: モック回答

DBとAI接続前に、画面だけ作る。

- ホーム
- 質問フォーム
- モード切替
- 回答表示
- 出典表示
- 回答不能表示

### Step 2: DB接続

PrismaとPostgreSQLを接続する。

初期スキーマは `db/schema.sql` を基準にする。

- documents
- source_chunks
- glossary_terms
- conversations
- messages
- message_citations
- answer_audit_logs

### Step 3: 用語辞書

質問文から用語の表記ゆれを拾う。

例:

- 教祖 -> おやさま
- 匂いがけ -> にをいがけ
- ぢば -> おぢば

資料と用語辞書は、MVP段階では次のJSONから読み込む。

- `data/source-chunks.json`
- `data/glossary-terms.json`

編集後は `npm run validate:sources` で検証する。

### Step 4: 検索

最初はキーワード検索でよい。

次にembedding検索を追加し、最後にハイブリッド検索にする。

### Step 5: RAG回答

検索結果だけをAIに渡して回答させる。

必須:

- 出典がない場合は回答しない
- 回答JSONを検証する
- 出典IDが実在するか確認する

### Step 6: ログ保存

回答と同時に監査ログを保存する。

- 検索候補
- 採用チャンク
- モード
- モデル名
- 回答状態
- safety_flags

---

## 5. RAG処理の実装責務

### 5.1 normalizeQuestion

役割:

- 全角半角の整理
- 余分な空白の削除
- 用語辞書による表記補正
- モード別の検索キーワード追加

### 5.2 safety

役割:

- 自傷、医療、法律、暴力、金銭などを検出する
- `safety_flags` を返す
- 回答可能か、専門相談先案内が必要かを判定する

### 5.3 retrieve

役割:

- キーワード検索
- ベクトル検索
- 権利確認済み資料への限定
- audience_levelsによる絞り込み

### 5.4 rerank

役割:

- 検索候補を再評価する
- 関連度の低い資料を落とす
- 同じ資料に偏りすぎないようにする

### 5.5 buildContext

役割:

- AIに渡す資料断片を整形する
- 出典ID、資料名、位置情報を保持する
- 引用可能範囲に応じて本文か要約を選ぶ

### 5.6 answer

役割:

- モード別プロンプトを組み立てる
- AI回答をJSONで受け取る
- 出典IDが正しいか検証する
- 回答不能時の文面を返す

---

## 6. 最初に作る画面

### 6.1 ホーム

機能:

- アプリ名
- 短い説明
- モード選択
- 質問入力
- 注意書き

### 6.2 回答画面

機能:

- 質問の再表示
- 回答本文
- 出典リスト
- 関連用語
- 免責表示
- もう一度質問する導線

### 6.3 履歴画面

機能:

- 過去質問一覧
- モード表示
- 日時
- 回答詳細への導線

MVP初期は匿名セッション単位でよい。

---

## 7. UIコンポーネント方針

### 7.1 ModeToggle

信仰のある方 / はじめての方 / 教会関係者の方を切り替える。

表示例:

- 信仰のある方
- はじめての方
- 教会関係者の方

内部値:

- believer
- non_believer
- church_staff

### 7.2 QuestionForm

大きめの入力欄を使う。

プレースホルダー例:

- 例: 人間関係で悩んでいます
- 例: にをいがけとは何ですか

### 7.3 AnswerView

回答本文と出典を分離して表示する。

回答本文だけが独立して見えないよう、出典を近くに置く。

### 7.4 CitationList

出典には次を表示する。

- 資料名
- 位置情報
- 版情報
- 引用または要約

### 7.5 SafetyNotice

医療、法律、自傷などの高リスク相談時に表示する。

---

## 8. 環境変数

```text
DATABASE_URL=
OPENAI_API_KEY=
OPENAI_EMBEDDING_MODEL=
OPENAI_ANSWER_MODEL=
APP_ENV=development
```

モデル名は実装時点の公式OpenAIドキュメントで確認して設定する。固定値を仕様書に埋め込むと、モデル更新時に古い構成が残るため避ける。

---

## 9. 初期シードデータ

最初は仮データでUIとRAGの流れを検証する。

ただし、本番・公開環境では権利未確認の本文を使わない。

シード対象:

- 用語辞書
- サンプルdocuments
- サンプルsource_chunks
- サンプル会話

サンプル本文には「開発用ダミー」と明記する。

---

## 10. 品質ゲート

MVPの回答生成は、次を満たさない場合は失敗扱いにする。

- citationsが1件以上ある
- citationのchunk_idがDBに存在する
- selected_chunk_idsが空ではない
- answer_statusが明確
- 高リスク相談時にsafety_flagsが残る
- 権利未確認資料を回答に使っていない

---

## 11. 実装ロードマップ

### 11.1 Day 1

- Next.jsプロジェクト作成
- Tailwind設定
- ホーム画面
- 質問フォーム
- モック回答表示

### 11.2 Day 2

- Prisma設定
- DBスキーマ作成
- シードデータ投入
- 履歴保存

### 11.3 Day 3

- キーワード検索
- 用語辞書補正
- 出典表示
- 回答不能表示

### 11.4 Day 4

- OpenAI API接続
- embedding作成
- RAG回答生成
- 監査ログ保存

### 11.5 Day 5

- 高リスク相談制御
- UI調整
- テスト質問で検証
- MVPレビュー

---

## 12. 初期実装で迷った場合の判断基準

- 機能追加より、出典必須を優先する
- 回答の自然さより、ズレないことを優先する
- 大規模構成より、検証しやすい構成を優先する
- 便利な断定より、回答不能を優先する
- 本番公開より、資料の権利確認を優先する
