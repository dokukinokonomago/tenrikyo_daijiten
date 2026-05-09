# 天理教AI大辞典 DB設計書 v1.0

作成日: 2026-05-09  
対象: MVP実装  
前提DB: PostgreSQL + pgvector

---

## 1. 設計方針

MVPのDBは、次の4点を最優先にする。

- 出典の追跡ができる
- 回答に使った資料を後から検証できる
- 用語表記の統一と未信者向け翻訳ができる
- 出典不足、禁止回答、高リスク相談をログで確認できる

本アプリでは「回答本文」より「どの資料を根拠にしたか」が重要である。そのため、回答・出典・検索結果・レビュー状態を分離して保存する。

---

## 2. 推奨構成

### 2.1 DB

PostgreSQLを採用する。

理由:

- 通常の業務データを扱いやすい
- pgvectorでベクトル検索を同居できる
- JSONBでAI応答や引用情報を柔軟に保存できる
- Supabase、Neon、Railwayなど移行先が多い

### 2.2 ベクトル検索

MVPではpgvectorを使う。

理由:

- 専用ベクトルDBを別途運用しなくてよい
- 資料本文とembeddingの整合性を保ちやすい
- 小規模MVPでは十分

将来、資料量や検索負荷が大きくなった場合のみ、Pinecone、Qdrant、Weaviateなどを検討する。

---

## 3. ER概要

```mermaid
erDiagram
  documents ||--o{ source_chunks : has
  source_chunks ||--o{ glossary_term_sources : referenced_by
  glossary_terms ||--o{ glossary_term_sources : has
  conversations ||--o{ messages : has
  conversations ||--o{ answer_audit_logs : has
  messages ||--o{ message_citations : has
  source_chunks ||--o{ message_citations : cited_by

  documents {
    uuid id PK
    text title
    text category
    text edition
    text publisher
    text copyright_status
    text citation_policy
    timestamptz created_at
    timestamptz updated_at
  }

  source_chunks {
    uuid id PK
    uuid document_id FK
    text location_label
    text text
    text normalized_text
    text summary
    text[] keywords
    text[] audience_levels
    text[] risk_tags
    vector embedding
    timestamptz created_at
    timestamptz updated_at
  }

  glossary_terms {
    uuid id PK
    text canonical
    text[] aliases
    text believer_description
    text non_believer_description
    text usage_notes
    text[] forbidden_rephrasings
    timestamptz created_at
    timestamptz updated_at
  }

  conversations {
    uuid id PK
    uuid user_id
    text anonymous_session_id
    text mode
    text title
    timestamptz created_at
    timestamptz updated_at
  }

  messages {
    uuid id PK
    uuid conversation_id FK
    text role
    text content
    text[] safety_flags
    timestamptz created_at
  }

  message_citations {
    uuid id PK
    uuid message_id FK
    uuid source_chunk_id FK
    text usage_note
    int display_order
  }

  answer_audit_logs {
    uuid id PK
    uuid conversation_id FK
    uuid user_message_id FK
    uuid assistant_message_id FK
    text mode
    uuid[] retrieved_chunk_ids
    uuid[] selected_chunk_ids
    text prompt_version
    text model_name
    text answer_status
    boolean blocked
    text block_reason
    text reviewer_status
    text reviewer_notes
    timestamptz created_at
  }
```

---

## 4. テーブル定義

### 4.1 documents

資料単位を管理する。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| title | text | yes | 資料名 |
| category | text | yes | scripture, official_material, publication など |
| edition | text | no | 版情報 |
| publisher | text | no | 発行元 |
| copyright_status | text | yes | unconfirmed, permitted, public, restricted |
| citation_policy | text | yes | none, summary_only, short_quote, full_quote |
| source_note | text | no | 登録時のメモ |
| created_at | timestamptz | yes | 作成日時 |
| updated_at | timestamptz | yes | 更新日時 |

制約:

- `copyright_status != 'permitted'` の資料は、本番回答に使わない
- `citation_policy = 'none'` の資料は、検索には使っても本文引用しない

### 4.2 source_chunks

RAG検索の最小単位。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| document_id | uuid | yes | documents.id |
| location_label | text | yes | 章、節、ページ、番号など |
| text | text | yes | 本文 |
| normalized_text | text | yes | 検索用に正規化した本文 |
| summary | text | no | 要約。引用不可資料では重要 |
| keywords | text[] | yes | 検索語 |
| audience_levels | text[] | yes | believer, non_believer |
| risk_tags | text[] | yes | medical, family, grief など |
| embedding | vector | no | 埋め込み |
| is_active | boolean | yes | 検索対象か |
| created_at | timestamptz | yes | 作成日時 |
| updated_at | timestamptz | yes | 更新日時 |

推奨:

- 1チャンクは300から800字程度
- 1チャンクに複数テーマを詰め込みすぎない
- 出典表示に耐える位置情報を必ず入れる

### 4.3 glossary_terms

用語辞書。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| canonical | text | yes | 正式表記 |
| aliases | text[] | yes | 表記ゆれ |
| believer_description | text | yes | 信者向け説明 |
| non_believer_description | text | yes | 未信者向け説明 |
| usage_notes | text | no | 使用上の注意 |
| forbidden_rephrasings | text[] | yes | 禁止言い換え |
| is_active | boolean | yes | 有効か |
| created_at | timestamptz | yes | 作成日時 |
| updated_at | timestamptz | yes | 更新日時 |

### 4.4 glossary_term_sources

用語と根拠資料を紐づける。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| glossary_term_id | uuid | yes | glossary_terms.id |
| source_chunk_id | uuid | yes | source_chunks.id |
| usage_note | text | no | この資料が何の根拠か |

用語説明も必ず出典に結びつけるため、配列ではなく中間テーブルにする。

### 4.5 conversations

会話単位。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| user_id | uuid | no | ログイン導入時に使用 |
| anonymous_session_id | text | no | 匿名利用時のセッションID |
| mode | text | yes | believer, non_believer, church_staff |
| title | text | yes | 履歴表示用 |
| created_at | timestamptz | yes | 作成日時 |
| updated_at | timestamptz | yes | 更新日時 |

### 4.6 messages

質問・回答の本文。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| conversation_id | uuid | yes | conversations.id |
| role | text | yes | user, assistant, system |
| content | text | yes | 本文 |
| safety_flags | text[] | yes | medical, self_harm など |
| created_at | timestamptz | yes | 作成日時 |

### 4.7 message_citations

回答メッセージと出典チャンクを紐づける。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| message_id | uuid | yes | messages.id |
| source_chunk_id | uuid | yes | source_chunks.id |
| usage_note | text | no | 回答のどの部分の根拠か |
| display_order | integer | yes | 表示順 |

### 4.8 answer_audit_logs

RAG回答の監査ログ。

| カラム | 型 | 必須 | 説明 |
| --- | --- | --- | --- |
| id | uuid | yes | 主キー |
| conversation_id | uuid | yes | conversations.id |
| user_message_id | uuid | yes | ユーザー質問 |
| assistant_message_id | uuid | no | AI回答。回答不能時はnull可 |
| mode | text | yes | believer, non_believer, church_staff |
| normalized_question | text | yes | 正規化済み質問 |
| retrieved_chunk_ids | uuid[] | yes | 検索で取得した候補 |
| selected_chunk_ids | uuid[] | yes | 回答に使ったチャンク |
| retrieval_scores | jsonb | yes | 検索スコア |
| prompt_version | text | yes | プロンプト版 |
| model_name | text | yes | 使用モデル |
| answer_status | text | yes | answered, insufficient_sources, blocked_high_risk, error |
| blocked | boolean | yes | ブロックしたか |
| block_reason | text | no | 理由 |
| reviewer_status | text | yes | unreviewed, approved, needs_fix, blocked_pattern |
| reviewer_notes | text | no | レビューコメント |
| created_at | timestamptz | yes | 作成日時 |

---

## 5. 初期Enum案

DBではtext + check制約で開始する。将来、厳密化が必要になったらenum型へ移行する。

### 5.1 mode

- believer
- non_believer
- church_staff

### 5.2 document_category

- scripture
- official_material
- publication
- internal_note

### 5.3 copyright_status

- unconfirmed
- permitted
- restricted
- public

### 5.4 citation_policy

- none
- summary_only
- short_quote
- full_quote

### 5.5 answer_status

- answered
- insufficient_sources
- blocked_high_risk
- error

### 5.6 reviewer_status

- unreviewed
- approved
- needs_fix
- blocked_pattern

---

## 6. インデックス設計

### 6.1 documents

- `documents(category)`
- `documents(copyright_status)`

### 6.2 source_chunks

- `source_chunks(document_id)`
- `source_chunks(is_active)`
- `source_chunks USING gin(keywords)`
- `source_chunks USING gin(audience_levels)`
- `source_chunks USING gin(risk_tags)`
- `source_chunks USING gin(to_tsvector('simple', normalized_text))`
- `source_chunks USING ivfflat(embedding vector_cosine_ops)`

日本語全文検索はMVPでは補助扱いにする。必要に応じてMeCab、pg_bigm、外部検索エンジンを検討する。

### 6.3 glossary_terms

- `glossary_terms(canonical)`
- `glossary_terms USING gin(aliases)`

### 6.4 messages

- `messages(conversation_id, created_at)`

### 6.5 answer_audit_logs

- `answer_audit_logs(created_at)`
- `answer_audit_logs(answer_status)`
- `answer_audit_logs(reviewer_status)`

---

## 7. RAG時のDB利用フロー

### 7.1 質問受付

1. conversationsを作成または取得
2. messagesにユーザー質問を保存
3. 用語辞書で表記ゆれを検出
4. normalized_questionを作る

### 7.2 検索

1. `source_chunks.is_active = true` のみ対象にする
2. `documents.copyright_status = 'permitted'` の資料に限定する
3. モードに応じて `audience_levels` を見る
4. キーワード検索とベクトル検索を実行する
5. 取得候補をスコアで再ランキングする

### 7.3 回答可否判定

回答不能にする条件:

- 候補が0件
- 上位候補のスコアが閾値未満
- 高リスク相談で安全な回答ができない
- selected_chunk_idsが空

### 7.4 回答保存

回答できた場合:

1. messagesにassistant回答を保存
2. message_citationsに出典を保存
3. answer_audit_logsに検索・生成ログを保存

回答不能の場合:

1. messagesに回答不能メッセージを保存
2. answer_audit_logsに `answer_status = insufficient_sources` または `blocked_high_risk` を保存

---

## 8. 個人情報対策

MVPではユーザー登録なしを推奨する。

保存時には、次の情報をマスキング対象にする。

- 電話番号
- メールアドレス
- 住所
- 実名らしき固有名詞
- 所属教会名
- 医療情報

完全な自動判定は難しいため、MVPでは「入力欄の注意書き」「ログレビュー」「将来のマスキング処理」を組み合わせる。

---

## 9. 初期データ投入方針

最初から大量登録しない。

推奨順:

1. 権利確認済みの短い公式資料
2. 用語辞書の根拠になる資料
3. MVPテスト質問に対応する資料
4. 相談系の回答に使いやすい資料

初期データは、各チャンクに必ず次を付ける。

- 資料名
- 位置情報
- 版情報
- 利用許諾状態
- 引用ポリシー
- キーワード
- audience_levels

---

## 10. MVPで先送りするもの

- 本格的なユーザー認証
- 教会長専用権限
- 監修者承認ワークフロー
- 複数管理者の権限分離
- 全文検索エンジンの分離
- 大規模ベクトルDB
- 自動個人情報マスキングの高精度化

---

## 11. 実装時の注意

- 出典表示は `message_citations` から生成する
- 回答本文に出典IDだけを埋め込んで終わらせない
- 用語説明は `glossary_terms` 単体ではなく `glossary_term_sources` で根拠確認する
- `answer_audit_logs` は利用者向け履歴ではなく、品質改善用として扱う
- 権利未確認資料は本番回答に使わない
- `source_chunks.text` を表示できるかどうかは `documents.citation_policy` で制御する
