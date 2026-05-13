# JSONからDB移行への境界設計 v0.1

作成日: 2026-05-14

## 目的

現在のMVPは `data/source-chunks.json` と `data/glossary-terms.json` を直接読み込むJSON検索で動いている。

この文書は、PostgreSQL + pgvectorへ移行するときに、どの情報をどのDBテーブルへ移すか、どの情報を追加で設計するかを明確にする。

## 現在のJSON構造

### source-chunks.json

現在の `SourceChunk` は次の項目を持つ。

| JSON項目 | 用途 |
| --- | --- |
| `id` | MVP内のチャンク識別子 |
| `sourceName` | 資料名 |
| `locationLabel` | 出典表示用の位置 |
| `edition` | 版・取り込み元の説明 |
| `text` | 本文 |
| `summary` | 回答・引用表示用の短い本文または要約 |
| `keywords` | JSON検索用キーワード |
| `audienceLevels` | 利用モード |
| `riskTags` | 医療、家族などの分類 |

### glossary-terms.json

現在の `GlossaryTerm` は次の項目を持つ。

| JSON項目 | 用途 |
| --- | --- |
| `canonical` | 正式表記 |
| `aliases` | 表記ゆれ |
| `believerDescription` | 信仰のある方向け説明 |
| `nonBelieverDescription` | 初めての方向け説明 |

## DB移行後の分離方針

JSONでは、資料メタ情報とチャンク情報が1レコードに混在している。

DB移行時は、次のように分離する。

| 現在の情報 | 移行先 | 方針 |
| --- | --- | --- |
| `sourceName` | `documents.title` | 資料単位で1件に集約する |
| `edition` | `documents.edition` | 同じ資料・同じ版ごとに集約する |
| 資料カテゴリ | `documents.category` | 三大原典は `scripture` |
| 権利確認状態 | `documents.copyright_status` | JSONにはないため移行時に追加する |
| 引用ポリシー | `documents.citation_policy` | JSONにはないため移行時に追加する |
| 取り込みメモ | `documents.source_note` | `data/import-report.json` の内容を反映する |
| `id` | `source_chunks.id` または `source_chunks.source_key` | 監査ログ互換のため、既存IDを保持する |
| `locationLabel` | `source_chunks.location_label` | 出典表示の基準として保持する |
| `text` | `source_chunks.text` | 本文。引用範囲に注意する |
| 検索正規化本文 | `source_chunks.normalized_text` | 移行時に生成する |
| `summary` | `source_chunks.summary` | 回答表示・引用制御に使う |
| `keywords` | `source_chunks.keywords` | 初期検索と移行検証に使う |
| `audienceLevels` | `source_chunks.audience_levels` | DBでも同名の意味で保持する |
| `riskTags` | `source_chunks.risk_tags` | 安全分類に使う |
| embedding | `source_chunks.embedding` | DB移行後に生成する |

## 追加で必要な資料メタ情報

本番MVPでは、JSONにない次の情報を資料単位で必ず持つ。

| 項目 | 初期候補 | 注意 |
| --- | --- | --- |
| `category` | `scripture` | おふでさき、おさしづ、みかぐらうたは三大原典として扱う |
| `publisher` | 未設定 | 正式な発行元を確認してから入れる |
| `copyright_status` | `unconfirmed` | 許諾確認前は本番回答に使わない |
| `citation_policy` | `summary_only` | 引用範囲確認前は本文引用を広げない |
| `source_note` | DOCX取り込み情報 | ファイル名、取り込み日、除外範囲を記録する |
| `is_active` | true/false | 権利確認できたものだけ本番検索対象にする |

## 既存IDの扱い

現在のチャンクIDは、検索テスト、出典表示、将来の監査ログで参照される。

そのため、DB移行時にIDを完全に捨てない。

推奨方針:

- `source_chunks.id` をUUIDにする場合は、別途 `source_key` を追加して現在のIDを保持する。
- 既存IDを主キーとして使う場合は、DB設計をUUID前提から変更する必要がある。
- 安全側の選択は、UUID主キー + `source_key` unique制約。

現行の `db/schema.sql` には `source_key` がない。DB実装へ進む前に追加を検討する。

## 権利・引用境界

公開前に、次のルールをDB側で表現できる必要がある。

- `copyright_status != 'permitted'` の資料は本番回答に使わない。
- `citation_policy = 'none'` の資料は本文表示しない。
- `citation_policy = 'summary_only'` の資料は要約中心で扱う。
- `citation_policy = 'short_quote'` の資料は短い引用だけ許可する。
- `citation_policy = 'full_quote'` は、明確に許諾がある場合だけ使う。

現在のローカルMVPでは、提供DOCXの本文を検索・表示に使っている。これは開発検証用であり、公開仕様とは分けて扱う。

## 移行ステップ案

1. `documents` に三大原典の資料レコードを作る。
2. `source_chunks` にJSONチャンクを投入する。
3. 既存JSON IDを `source_key` として保持する。
4. `normalized_text` を移行時に生成する。
5. `keywords`、`audience_levels`、`risk_tags` をそのまま移す。
6. `copyright_status` と `citation_policy` が許可条件を満たすものだけ検索対象にする。
7. embeddingはDB投入後に別ジョブで生成する。
8. `npm run test:search` 相当のDB検索テストで、JSON検索と主要ケースを比較する。

## 移行前に決めること

- `source_chunks` に `source_key` を追加するか。
- `documents.is_active` を追加するか、`copyright_status` と `citation_policy` だけで制御するか。
- `glossary_terms` の説明文にも出典必須ルールを適用するタイミング。
- 既存JSONをいつまで正とし、DBをいつから正にするか。
- 開発用資料と公開用資料をDB上でどう分けるか。

## Step 3の結論

DB実装へ進む前に、まず `db/schema.sql` に次の調整を検討する。

- `source_chunks.source_key text unique` の追加。
- `documents.is_active boolean` の追加。
- `documents.copyright_status` と `documents.citation_policy` を検索条件に必ず使う方針の明文化。

この調整後に、JSONからDBへ移す投入スクリプトを作る。
