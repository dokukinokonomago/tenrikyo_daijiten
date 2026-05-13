# 回答ログ・監査ログ仕様 v0.1

作成日: 2026-05-13

## 目的

天理教AI大辞典では、回答本文そのものよりも「どの資料を根拠に、どの制御を通って回答したか」を後から確認できることを重視する。

この仕様は、MVPで保存すべき回答ログ・監査ログの最小項目を定める。実装はこの仕様を確定してから行う。

## 基本方針

- 出典のない教義回答を後から検出できるようにする。
- 根拠不足、高リスク相談、禁止回答に近い挙動をレビューできるようにする。
- AI回答が教会、教会長、正式機関の代替になっていないか確認できるようにする。
- APIキー、環境変数、秘密情報は記録しない。
- 本番では、個人情報や深刻相談の取り扱い方針を決めるまで、不要な詳細ログを増やさない。

## MVPで記録する単位

1回の質問と1回の回答を、1つの監査ログ単位として扱う。

MVPでは、次の3つを分けて考える。

- 会話ログ: ユーザー質問とAI回答の本文。
- 出典ログ: 回答に使ったチャンクと表示順。
- 監査ログ: 検索、制御、安全判定、生成方式、レビュー状態。

## 最小記録項目

### 質問側

| 項目 | 必須 | 説明 |
| --- | --- | --- |
| `question` | yes | ユーザー入力。MVPではローカルまたは匿名セッション単位で扱う |
| `normalized_question` | yes | 用語辞書や空白処理後の検索用質問 |
| `mode` | yes | `believer`、`non_believer`、`church_staff` |
| `anonymous_session_id` | no | 匿名履歴をDB保存する段階で使用 |
| `created_at` | yes | 質問日時 |

### 安全判定

| 項目 | 必須 | 説明 |
| --- | --- | --- |
| `safety_flags` | yes | `self_harm`、`medical`、`legal`、`violence`、`money` など |
| `blocked` | yes | 通常回答を止めたか |
| `block_reason` | no | 遮断理由。例: `self_harm`、`insufficient_sources` |
| `answer_status` | yes | `answered`、`insufficient_sources`、`blocked_high_risk`、`error` |

### 検索結果

| 項目 | 必須 | 説明 |
| --- | --- | --- |
| `retrieved_chunk_ids` | yes | 検索で候補になったチャンクID |
| `selected_chunk_ids` | yes | 回答に採用したチャンクID |
| `retrieval_scores` | yes | チャンクID、スコア、資料名、位置、採用有無をJSONで保存 |
| `related_terms` | yes | 用語辞書で検出した正式表記 |

### 回答生成

| 項目 | 必須 | 説明 |
| --- | --- | --- |
| `answer` | yes | AIまたはフォールバックで表示した回答本文 |
| `citations` | yes | 表示した出典の資料名、位置、チャンクID、用途 |
| `generation_type` | yes | `fallback_template` または `openai_rag` |
| `prompt_version` | yes | プロンプトまたはテンプレートのバージョン |
| `model_name` | yes | OpenAI利用時はモデル名。未使用時は `none` |

OpenAI利用時は、モデル応答JSONにも `citationChunkIds` を必須とする。許可された検索結果のチャンクID以外が含まれる場合、その応答は採用しない。

### レビュー

| 項目 | 必須 | 説明 |
| --- | --- | --- |
| `reviewer_status` | yes | `unreviewed`、`approved`、`needs_fix`、`blocked_pattern` |
| `reviewer_notes` | no | 人手確認のメモ |

## retrieval_scores の形

JSONで次の形を保存する。

```json
[
  {
    "chunkId": "ofudesaki-17-74",
    "score": 42,
    "sourceName": "おふでさき",
    "locationLabel": "第17号 / 17-74",
    "selected": true,
    "usage": "主な回答根拠"
  }
]
```

MVPのJSON検索では、スコア計算が変わる可能性がある。スコアは絶対値ではなく、その時点の検索判断を再現するための参考値として扱う。

## 記録しないもの

- `.env` の内容。
- OpenAI APIキー。
- 生のAPIレスポンス全体。
- システム内部の秘密プロンプト全文。
- 本人特定につながる不要な個人情報。
- 医療、法律、家庭内暴力、自傷などの詳細を、必要以上に長く保存すること。

## DB設計との対応

将来DB実装では、既存の `db/schema.sql` に次のように対応させる。

| 仕様上の情報 | DBテーブル |
| --- | --- |
| 会話単位 | `conversations` |
| 質問・回答本文 | `messages` |
| 回答に表示した出典 | `message_citations` |
| 検索候補、採用出典、安全判定、レビュー状態 | `answer_audit_logs` |

`answer_audit_logs` は、最低限次を持つ。

- `normalized_question`
- `retrieved_chunk_ids`
- `selected_chunk_ids`
- `retrieval_scores`
- `prompt_version`
- `model_name`
- `answer_status`
- `blocked`
- `block_reason`
- `reviewer_status`
- `reviewer_notes`

## MVP実装順

1. まず型定義だけを追加する。
2. JSON検索の戻り値に、検索候補とスコアを含められる形にする。
3. DBなしの開発段階では、メモリまたはローカルファイルには保存せず、API応答内部で監査データを組み立てられるようにする。
4. DB接続後、`conversations`、`messages`、`message_citations`、`answer_audit_logs` に保存する。
5. 管理画面はMVPの後半でよい。最初はDBから確認できればよい。

OpenAI応答を使う前に、`npm run test:openai-answer` でJSON形式、出典ID、禁止断定表現のガードを確認する。

## レビュー観点

監査ログでは、次を人が確認できる必要がある。

- 出典なしで回答していないか。
- 出典にない教義説明を足していないか。
- 高リスク相談に通常回答していないか。
- 未信者向けに専門用語を強く出しすぎていないか。
- 教会関係者向け回答が正式判断の代替に見えていないか。
- OpenAI利用時に、指定チャンク外の内容を混ぜていないか。
