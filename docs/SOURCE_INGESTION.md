# 資料投入ガイド v1.0

作成日: 2026-05-09  
対象: MVPの資料差し替え・追加

---

## 1. 基本方針

公開・本番利用では、権利確認または利用許諾が取れた資料だけを登録する。

現時点の `data/source-chunks.json` は開発用サンプルであり、正式資料ではない。

---

## 2. 編集するファイル

資料本文:

```text
data/source-chunks.json
```

用語辞書:

```text
data/glossary-terms.json
```

---

## 3. source-chunks.json の形式

```json
{
  "id": "unique-source-id",
  "sourceName": "資料名",
  "locationLabel": "章・節・ページ・番号など",
  "edition": "版情報",
  "text": "本文",
  "summary": "回答に使う短い要約",
  "keywords": ["検索語"],
  "audienceLevels": ["believer", "non_believer", "church_staff"],
  "riskTags": []
}
```

### 必須ルール

- `id` は重複させない
- `sourceName` は正式な資料名にする
- `locationLabel` は後から確認できる粒度にする
- `edition` には版、発行年、登録日などを入れる
- `text` は許諾範囲内の本文だけにする
- `summary` は回答生成に使える短い説明にする
- `keywords` は最低1件入れる
- `audienceLevels` は `believer`、`non_believer`、`church_staff` のいずれかを入れる

---

## 4. glossary-terms.json の形式

```json
{
  "canonical": "正式表記",
  "aliases": ["表記ゆれ"],
  "believerDescription": "信者向け説明",
  "nonBelieverDescription": "未信者向け説明"
}
```

### 必須ルール

- `canonical` は重複させない
- `aliases` は他の用語と衝突させない
- 用語説明は、将来的に根拠資料と紐づける
- 未信者向け説明では専門用語を増やしすぎない

---

## 5. 検証コマンド

資料を編集したら、必ず実行する。

```bash
npm run validate:sources
```

このコマンドで確認すること:

- JSON形式
- 必須項目
- モード指定
- source chunk IDの重複
- 用語の正式表記重複
- aliasesの衝突

---

## 6. DOCX原典データの取り込み

手元のDOCXからMVP用チャンクを生成する場合は、次を実行する。

```bash
npm run import:canonical-docx
npm run validate:sources
```

生成されるファイル:

- `data/source-chunks.json`
- `data/import-report.json`

現時点の取り込みスクリプトは、次の方針で動く。

- `おふでさき`:  Wikisource由来DOCXから、お歌部分のみを1711首取り込む
- `おさしづ`: 明治20年から明治40年のDOCXから、年代表記・表題を保持して5237件取り込む
- `おさしづ`: 広告、ナビゲーション、カテゴリ表示は除外する
- `おさしづ`: DOCX内で本文詳細ではなく検索索引の抜粋として存在するものは、`locationLabel` に `索引抜粋` と明示する
- `みかぐらうた`: 歌本文のみ取り込む
- `みかぐらうた`: DOCXが資料フォルダ内に見つからない場合は、既存JSONの16チャンクを保持する
- `みかぐらうた` DOCX内の解説、目次、外部サイト案内は、公式性と利用許諾の確認前のため検索対象から除外する
- `天理教教典`: `天理教教典全文.docx` から章立てチャンクと章本文チャンクを取り込む
- `天理教教典`: 本文解釈や教義判断は加えず、章見出しと本文を検索チャンク化する
- `天理教教典`: 公開前に引用範囲、本文表示量、監修確認の扱いを確認する

---

## 7. 本番移行時の注意

MVPのJSON管理は初期検証用である。

本番では、`docs/DATABASE_DESIGN.md` と `db/schema.sql` に沿ってPostgreSQLへ移す。

移行時に守ること:

- 権利未確認資料を投入しない
- 長文引用できない資料は `summary` 中心で扱う
- 版情報を消さない
- 出典表示に使える位置情報を必ず残す
- 回答に使ったchunk IDを監査ログへ保存する
