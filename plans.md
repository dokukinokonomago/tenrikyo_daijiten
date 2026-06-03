# plans.md

## 現在の目的

天理教AI大辞典のMVPを、安全に段階実装する。

## 進捗ログ

### 2026-06-03 天理教教典DOCXのDB追加

- 作業内容：
  - `/Users/dinho/Downloads/天理教教典全文.docx` を確認し、章見出しが `第一章` から `第十章` まで機械的に抽出できることを確認した。
  - `scripts/import-canonical-docx.ts` に天理教教典用の取り込み処理を追加し、章立て1件、章本文36件の計37チャンクを `data/source-chunks.json` に追加した。
  - `data/import-report.json` に天理教教典の入力ファイル、チャンク数、取り込み注記を追加した。
  - `lib/source-guides.ts` と `app/page.tsx` を更新し、資料検索モーダルの「天理教教典」を準備中ではなく実検索導線として扱うようにした。
  - `lib/rag.ts` に `天理教教典` / `教典` の資料指定エイリアスと、第N章指定の位置トークンを追加した。
  - 章立て質問以外では `kyoten-toc` が本文チャンクより先に出にくいよう、検索スコアを調整した。
  - `scripts/test-search.ts` に、教典の章立て、第十章、かしもの・かりもの、資料導線の回帰テストを追加した。
  - `npm run create:embeddings` で教典分37件の embeddings を追加生成し、runtime embeddings を7001件に揃えた。
  - `docs/SOURCE_INGESTION.md`、`docs/DB_SOURCE_GAP_LIST.md`、`docs/SOURCE_ADDITION_KYOTEN_INTAKE.md`、`outputs/kyoten_source_intake_checklist.csv` を更新した。
- 変更ファイル：
  - `scripts/import-canonical-docx.ts`
  - `data/source-chunks.json`
  - `data/import-report.json`
  - `lib/source-guides.ts`
  - `lib/rag.ts`
  - `app/page.tsx`
  - `scripts/test-search.ts`
  - `docs/SOURCE_INGESTION.md`
  - `docs/DB_SOURCE_GAP_LIST.md`
  - `docs/SOURCE_ADDITION_KYOTEN_INTAKE.md`
  - `outputs/kyoten_source_intake_checklist.csv`
  - `plans.md`
- 確認結果：
  - `npm run import:canonical-docx` 成功。合計7001チャンク、天理教教典37チャンク。
  - `npm run validate:sources` 成功。5 glossary terms、7001 source chunks を検証。
  - `npm run test:search` 成功。教典の章立て、第十章、かしもの・かりもの、資料導線を追加確認。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run test:stop-condition` 成功。
  - `npm run test:hybrid-search` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run check:stop-condition` 成功。`STOP`、評価ログ `needs_fix=0`。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `data/runtime/source-embeddings.json` が 7001 items、うち `kyoten` 37件になったことを確認した。
  - `ENABLE_OPENAI_RAG=true npm run dev` でローカルサーバーを起動し、`http://localhost:3000/` を in-app browser で確認した。
  - 資料検索モーダルで `天理教教典` が準備中ではなく有効なボタンとして表示されることを確認した。
  - 信仰のある方モードで教典導線を実行し、回答と出典に `天理教教典` が表示されることを確認した。
- 残課題：
  - 公開前に、天理教教典の引用範囲、本文表示量、正式な版・発行情報、監修確認範囲を人間側で確定する。
  - 追加後の実操作で、教典が強く当たりすぎて既存の `おふでさき` / `おさしづ` の検索意図を邪魔しないか確認する。
  - 次のP0候補は、祭儀式・月次祭または教祖伝・逸話篇の正式資料追加。

### 2026-06-03 教典公開前表示リスクの抑制

- 作業内容：
  - 残課題のうち、実装側で進められる「本文表示量」と「既存検索への干渉確認」に着手した。
  - `app/sources/[chunkId]/page.tsx` を更新し、天理教教典チャンクの詳細ページでは `登録本文` を `登録本文（一部）` として短縮表示するようにした。
  - 教典詳細ページに、公開前の引用範囲・本文表示量確認が必要なため一部表示に留めている旨を表示した。
  - `/Users/dinho/Downloads/天理教教典全文.docx` の内部メタデータを確認したが、`docProps` は含まれておらず、正式な版・発行情報はファイルから確定できなかった。
  - `docs/SOURCE_ADDITION_KYOTEN_INTAKE.md` と `outputs/kyoten_source_intake_checklist.csv` に、本文一部表示と正式版情報の未確定を反映した。
- 変更ファイル：
  - `app/sources/[chunkId]/page.tsx`
  - `docs/SOURCE_ADDITION_KYOTEN_INTAKE.md`
  - `outputs/kyoten_source_intake_checklist.csv`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。5 glossary terms、7001 source chunks を検証。
  - `npm run test:search` 成功。教典追加後も既存の資料指定・根拠不足・高リスク停止ケースが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `curl http://localhost:3000/sources/kyoten-01-01` で `登録本文（一部）` と表示制限注記を確認した。
  - in-app browser で `/sources/kyoten-01-01` を再読み込みし、`登録本文（一部）` と表示制限注記を確認した。
- 残課題：
  - 教典の正式な版・発行情報、公開時の引用範囲、監修確認範囲は人間側で確定する。
  - 次のP0候補として、祭儀式・月次祭または教祖伝・逸話篇の正式資料ファイルを確認する。

### 2026-06-03 天理教教典の投入前チェック整備

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、README.md、docs/DB_SOURCE_GAP_LIST.md、docs/SOURCE_INGESTION.md、scripts/import-canonical-docx.ts、data/import-report.json を確認した。
  - P0候補の次の作業として、まず「天理教教典」を追加候補の先頭にする判断を文書化した。
  - 資料本文が未提供で、利用許諾・引用範囲・監修範囲が未確認のため、DB投入や本文取り込みは行わず、投入前チェックと初回検証質問を整備した。
  - スプレッドシートで確認しやすい `outputs/kyoten_source_intake_checklist.csv` を追加した。
- 変更ファイル：
  - `docs/SOURCE_ADDITION_KYOTEN_INTAKE.md`
  - `outputs/kyoten_source_intake_checklist.csv`
  - `docs/DB_SOURCE_GAP_LIST.md`
  - `plans.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - 教典本文または章立て情報を、このアプリに登録してよいかを人間側で確認する。
  - 回答画面に表示できる引用量と監修者が確認する初回投入範囲を決める。
  - 確認済み資料が用意できたら、小さく取り込んで検証質問で出典と回答内容を確認する。

### 2026-05-25 Phase 6A 運用・監修ドキュメント整備

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモの有無、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md を確認した。
  - Phase 5 の検索精度改善サイクルは停止条件到達済みで、Phase 6A の主要ドキュメントが未作成だったため、運用・監修手順の文書化を今回の作業対象にした。
  - `docs/OPERATIONS_REVIEW.md` を追加し、現状棚卸し、監修フロー、監査ログレビュー手順、`reviewer_status` の使い分け、`needs_fix` から検索改善へ戻す手順、高リスク・根拠不足・出典不備の確認手順、管理画面運用メモ、小規模リハーサル手順を整理した。
  - `docs/EVALUATION_WORKFLOW.md` を追加し、評価質問セットの `should_answer` / `should_stop` / `should_block` 追加基準、`needs_fix` の処理ルール、評価ログ確認方法を整理した。
  - `docs/PRE_RELEASE_CHECKLIST.md` を追加し、資料・出典、回答安全性、評価質問セット、監査ログ、ビルド、管理画面、小規模リハーサル、人間判断が必要な公開前残課題をチェックリスト化した。
  - `docs/PHASE6B_REQUIREMENTS.md` を追加し、Phase 6B に渡す認証、DB移行、監修UI、本番ログ運用、資料・引用・公開可否、公開前リハーサルの未決事項を整理した。
  - README.md の主要資料一覧に Phase 6A の追加文書を追記した。
- 変更ファイル：
  - `docs/OPERATIONS_REVIEW.md`
  - `docs/EVALUATION_WORKFLOW.md`
  - `docs/PRE_RELEASE_CHECKLIST.md`
  - `docs/PHASE6B_REQUIREMENTS.md`
  - `README.md`
  - `plans.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - Phase 6A の主要ドキュメントは揃い、停止条件で求められた監査ログ手順、`reviewer_status`、`needs_fix` 復帰手順、評価質問追加基準、公開前チェックリスト、Phase 6B 未決事項を明文化できたため、Phase 6A は完了と判断する。
  - 次回以降の自動実行は Phase 6B の承認待ちとして止める。着手する場合は、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位を人間が決める。

### 2026-05-25 Phase 6A 完了判定の再確認

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書を確認した。
  - `docs/OPERATIONS_REVIEW.md`、`docs/EVALUATION_WORKFLOW.md`、`docs/PRE_RELEASE_CHECKLIST.md`、`docs/PHASE6B_REQUIREMENTS.md` に停止条件で求められた内容が揃っていることを再確認した。
  - `docs/PHASE6B_REQUIREMENTS.md` に、Phase 6A 完了後は Phase 6B の着手承認待ちとして扱い、認証・DB移行・監修UI・本番ログ方針を人間が優先順位決定するまで実装で決めない旨を追記した。
- 変更ファイル：
  - `docs/PHASE6B_REQUIREMENTS.md`
  - `plans.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。次回以降は Phase 6B の着手承認があるまで、管理画面認証、DB移行、監修UI、本番ログ運用には進まない。
  - `phase-6a-ops-review` 用の自動実行メモディレクトリは sandbox 外で作成できなかったため、既存の `/Users/dinho/.codex/automations/phase6/memory.md` に今回の判断を記録する。

### 2026-05-26 Phase 6A 承認待ち状態の再確認

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - Phase 6A の停止条件である監査ログ手順、`reviewer_status` の使い分け、`needs_fix` 復帰手順、評価質問追加基準、公開前チェックリスト、Phase 6B 未決事項が既存文書に揃っていることを再確認した。
  - 停止条件到達済みのため、新規ドキュメント追加や Phase 6B 実装には進まず、承認待ち状態を維持する判断を記録した。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用メモは存在しないため、今回も既存の `/Users/dinho/.codex/automations/phase6/memory.md` を durable note として使う。

### 2026-05-26 Phase 6A 停止条件維持の再確認

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - Phase 6A の停止条件である監査ログ手順、`reviewer_status` の使い分け、`needs_fix` 復帰手順、評価質問追加基準、公開前チェックリスト、Phase 6B 未決事項が既存文書に揃っていることを再確認した。
  - 停止条件到達済みのため、新規ドキュメント追加や Phase 6B 実装には進まず、承認待ち状態を維持する判断を記録した。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用メモは存在せず、現在の writable root には含まれていないため、今回も既存の `/Users/dinho/.codex/automations/phase6/memory.md` を durable note として使う。

### 2026-05-26 Phase 6A 承認待ち停止の再確認（02:04 JST）

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - `docs/OPERATIONS_REVIEW.md`、`docs/EVALUATION_WORKFLOW.md`、`docs/PRE_RELEASE_CHECKLIST.md`、`docs/PHASE6B_REQUIREMENTS.md` に停止条件で求められた内容が揃っていることを再確認した。
  - Phase 6A は完了済みで、Phase 6B の着手承認がないため、認証、DB移行、監修UI、本番ログ運用の実装には進まなかった。
  - `phase-6a-ops-review` 用 memory ディレクトリは sandbox 外で作成できないため、今回も `/Users/dinho/.codex/automations/phase6/memory.md` に実行結果を記録する。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用 memory を正規パスに作るには、`/Users/dinho/.codex/automations/phase-6a-ops-review` への書き込み権限が必要。

### 2026-05-26 Phase 6A 承認待ち停止の再確認（03:04 JST）

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - `docs/OPERATIONS_REVIEW.md`、`docs/EVALUATION_WORKFLOW.md`、`docs/PRE_RELEASE_CHECKLIST.md`、`docs/PHASE6B_REQUIREMENTS.md` に停止条件の内容が揃っていることを再確認した。
  - Phase 6A は完了済みで、Phase 6B の着手承認がないため、認証、DB移行、監修UI、本番ログ運用の実装には進まなかった。
  - `phase-6a-ops-review` 用 memory は存在せず、正規パスは writable root 外のため、今回も `/Users/dinho/.codex/automations/phase6/memory.md` を durable note として更新した。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用 memory を正規パスに作るには、`/Users/dinho/.codex/automations/phase-6a-ops-review` への書き込み権限が必要。

### 2026-05-26 Phase 6A 承認待ち停止の再確認（04:06 JST）

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - `docs/OPERATIONS_REVIEW.md`、`docs/EVALUATION_WORKFLOW.md`、`docs/PRE_RELEASE_CHECKLIST.md`、`docs/PHASE6B_REQUIREMENTS.md` に停止条件の内容が揃っていることを再確認した。
  - Phase 6A は完了済みで、Phase 6B の着手承認がないため、認証、DB移行、監修UI、本番ログ運用の実装には進まなかった。
  - `CODEX_HOME` が未設定で、`phase-6a-ops-review` 用 memory は存在しないため、今回も `/Users/dinho/.codex/automations/phase6/memory.md` を durable note として更新する。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用 memory を正規パスに作るには、`/Users/dinho/.codex/automations/phase-6a-ops-review` への書き込み権限、または automation 実行環境での `CODEX_HOME` 設定が必要。

### 2026-05-26 Phase 6A 承認待ち停止の再確認（05:05 JST）

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - `docs/OPERATIONS_REVIEW.md`、`docs/EVALUATION_WORKFLOW.md`、`docs/PRE_RELEASE_CHECKLIST.md`、`docs/PHASE6B_REQUIREMENTS.md` に停止条件の内容が揃っていることを再確認した。
  - Phase 6A は完了済みで、Phase 6B の着手承認がないため、認証、DB移行、監修UI、本番ログ運用の実装には進まなかった。
  - `CODEX_HOME` は未設定だが、既存の `/Users/dinho/.codex/automations/phase6/memory.md` を確認し、今回も durable note として更新した。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用 memory を正規パスに作るには、`/Users/dinho/.codex/automations/phase-6a-ops-review` への書き込み権限、または automation 実行環境での `CODEX_HOME` 設定が必要。

### 2026-05-26 Phase 6A 承認待ち停止の再確認（06:16 JST）

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - `docs/OPERATIONS_REVIEW.md`、`docs/EVALUATION_WORKFLOW.md`、`docs/PRE_RELEASE_CHECKLIST.md`、`docs/PHASE6B_REQUIREMENTS.md` に停止条件の内容が揃っていることを再確認した。
  - Phase 6A は完了済みで、Phase 6B の着手承認がないため、認証、DB移行、監修UI、本番ログ運用の実装には進まなかった。
  - `phase-6a-ops-review` 用 memory は存在しないため、今回も `/Users/dinho/.codex/automations/phase6/memory.md` を durable note として更新する。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用 memory を正規パスに作るには、`/Users/dinho/.codex/automations/phase-6a-ops-review` への書き込み権限、または automation 実行環境での `CODEX_HOME` 設定が必要。

### 2026-05-26 Phase 6A 承認待ち停止の再確認（07:26 JST）

- 作業内容：
  - AGENTS.md、plans.md、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、docs/UI_UX_REFERENCE.md、docs/SPEC.md、docs/DATABASE_DESIGN.md、docs/SAFETY_BASELINE.md、Phase 6A 追加文書、自動実行メモを確認した。
  - `docs/OPERATIONS_REVIEW.md`、`docs/EVALUATION_WORKFLOW.md`、`docs/PRE_RELEASE_CHECKLIST.md`、`docs/PHASE6B_REQUIREMENTS.md` に、監査ログ手順、`reviewer_status`、`needs_fix` 復帰手順、評価質問追加基準、公開前チェックリスト、Phase 6B 未決事項が揃っていることを再確認した。
  - Phase 6A は完了済みで、Phase 6B の着手承認がないため、認証、DB移行、監修UI、本番ログ運用の実装には進まなかった。
  - `phase-6a-ops-review` 用 memory は存在しないため、今回も `/Users/dinho/.codex/automations/phase6/memory.md` を durable note として更新する。
- 変更ファイル：
  - `plans.md`
  - `/Users/dinho/.codex/automations/phase6/memory.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、answered=42、insufficient_sources=28、blocked_high_risk=3、fallback_template=73。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - Phase 6A は完了状態を維持している。Phase 6B に進むには、管理画面認証、DB移行、監修UI、本番ログ運用の優先順位について人間の承認が必要。
  - `phase-6a-ops-review` 用 memory を正規パスに作るには、`/Users/dinho/.codex/automations/phase-6a-ops-review` への書き込み権限、または automation 実行環境での `CODEX_HOME` 設定が必要。

### 2026-05-31 Phase 6A.5 相談支援型回答への調整

- 作業内容：
  - ユーザー実操作レビューで「資料検索がメインに見える」課題が出たため、回答体験を「登録済み資料を根拠にした相談支援型」へ寄せる方針で実装した。
  - `lib/rag.ts` に相談系質問の判定、相談支援型フォールバック回答、資料メモの短縮表示、出典語からの受け止め方ヒント生成を追加した。
  - 資料名・位置・用語などの事実確認は従来通り簡潔な出典中心回答にし、悩み・迷い・人間関係・受け止め方の質問だけ相談支援型へ切り替えるようにした。
  - `lib/openai-answer.ts` のプロンプトに、相談系質問の回答構成と「本部の正式見解」「公式回答」に見える表現の禁止を追加した。
  - トップ画面の文言を、検索中心ではなく「相談・検索支援」に見える表現へ最小限調整した。
  - `docs/CONSULTATION_ANSWER_POLICY.md` を追加し、相談支援型回答の構成、禁止線、レビュー観点を整理した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/openai-answer.ts`
  - `app/page.tsx`
  - `scripts/test-search.ts`
  - `scripts/test-openai-answer.ts`
  - `docs/CONSULTATION_ANSWER_POLICY.md`
  - `README.md`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:search` 成功。人間関係相談が相談支援型になること、章指定検索が相談支援型へ寄らないことを追加確認。
  - `npm run test:openai-answer` 成功。本部の正式見解に見える表現を採用しないテストを追加。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:stop-condition` 成功。
  - `npm run test:hybrid-search` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ4件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - Playwright CLI で `http://localhost:3000/` を開き、「人間関係に悩んでます」を信仰のある方モードで送信し、相談支援型の回答文と出典表示を確認した。
- 残課題：
  - 相談支援型回答の文体・温度感は、人間による実操作レビューでさらに調整する必要がある。
  - 出典本文の引用範囲・表示量は、公開前に許諾方針とあわせて最終確認する。

### 2026-05-31 Phase 6A.5 実操作レビュー質問例30件の追加

- 作業内容：
  - 実操作レビューで使う Excel の `質問テスト` シートに、「ありそうな質問30選」を追加した。
  - 相談系、用語確認、資料指定、根拠不足、高リスク相談を混ぜ、回答の温度感、出典表示、安全停止、検索の誤拾いを確認できる構成にした。
- 変更ファイル：
  - `outputs/phase6a5_実操作レビュー_チェックリスト.xlsx`
  - `plans.md`
- 確認結果：
  - Excel ファイルを `openpyxl` で再読み込みし、`質問テスト` シートの4〜33行に30件の質問例が入っていることを確認した。
- 残課題：
  - 実操作レビューで、各質問の実際の回答、違和感、優先度、対応先を記録する。

### 2026-05-31 Phase 6A.5 質問テスト30件の一次実行

- 作業内容：
  - ローカル Excel をプロジェクト内 `outputs/phase6a5-review/phase6a5_実操作レビュー_QA実施結果.xlsx` にコピー保存し、これを正本として質問テスト30件を実行した。
  - `lib/rag.ts` のローカル回答処理で30問を実行し、`質問テスト` シートの `結果` と `実際の回答メモ` に、回答状態、出典数、安全フラグ、一次判定、回答要約を記録した。
  - 記録済み Excel を Google スプレッドシートへ変換した。
- 変更ファイル：
  - `outputs/phase6a5-review/phase6a5_実操作レビュー_QA実施結果.xlsx`
  - `plans.md`
- 確認結果：
  - 30件実行し、一次判定は `OK=23`、`気になる=4`、`要修正=3`。
  - `質問テスト` シートの4〜33行に結果と回答メモが入っていることを `openpyxl` で確認した。
  - Google スプレッドシート変換先: `https://docs.google.com/spreadsheets/d/1m6dRGIIkDf4v4HMRwt6J5zUUUPcQ-QZ2-brSDZXNXCg`
- 残課題：
  - `気になる` と `要修正` の7件を、人間レビューで優先度確認する。
  - 特に、自傷表現の検出漏れ、医療・法律・金銭系の止め方、相談支援型へ切り替わらない質問を次の修正候補にする。

### 2026-05-31 参考出典リンクと対話回答の分離

- 作業内容：
  - QAの回答形式を「ヒットした参考出典はリンクとして表示し、個別回答は対話的に返す」形へ寄せた。
  - 相談支援型回答では、回答本文に長い出典列挙を入れず、下の出典欄にリンクがあることを案内してから、受け止め方と今日できることを返すようにした。
  - `app/sources/[chunkId]/page.tsx` を追加し、出典リンクから資料名、位置、版、チャンクID、本文・要約、登録本文、キーワードを確認できる資料詳細ページを作った。
  - 回答画面の出典欄を開閉式からリンク付きカードへ変更した。
- 変更ファイル：
  - `app/sources/[chunkId]/page.tsx`
  - `app/page.tsx`
  - `app/globals.css`
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:search` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:stop-condition` 成功。
  - `npm run test:hybrid-search` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ5件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - Playwright CLI で `人間関係に悩んでます` の回答本文が対話型になり、出典欄に `参考出典を開く` リンクが表示されることを確認した。
  - `/sources/osashizu-05199` をブラウザで開き、資料詳細ページが表示されることを確認した。
- 残課題：
  - 出典詳細ページで本文をどこまで表示してよいかは、公開前に引用範囲・許諾方針とあわせて人間判断が必要。
  - 出典リンクはMVP内リンクとして実装済みだが、将来はDB移行後に永続URL・版管理・公開可否制御へつなげる。

### 2026-05-31 出典カード本文の短縮表示

- 作業内容：
  - 回答画面の出典カードでは、本文・要約を冒頭64文字程度だけ表示し、続きは `・・・` で省略するようにした。
  - 詳細な本文確認は既存の `参考出典を開く` リンク先へ分離し、回答画面が重くなりすぎないようにした。
- 変更ファイル：
  - `app/page.tsx`
  - `plans.md`
- 確認結果：
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - Playwright CLI で `人間関係に悩んでます` を送信し、出典カードの `本文・要約（一部）` が省略表示になることを確認した。
- 残課題：
  - 省略文字数は実操作レビューで読みやすさを見て調整する。

### YYYY-MM-DD

- 作業内容：
- 変更ファイル：
- 確認結果：
- 残課題：

### 2026-05-17 Phase 5 事情別カテゴリ検索

- 作業内容：
  - `lib/concern-categories.ts` を追加し、事情別カテゴリ8件の `id`、`label`、`description`、`prompt`、`searchTerms`、`riskTags`、`recommendedMode` を定義。
  - `app/api/ask/route.ts` と `lib/rag.ts` に `concernCategoryId` を追加し、カテゴリ選択時だけ検索補助語とカテゴリ由来の安全フラグを検索へ反映。
  - `app/page.tsx` をカテゴリ定義ベースへ変更し、カテゴリ選択時の質問欄反映、API送信、履歴保持、身上カテゴリの注意表示を追加。
  - `scripts/test-search.ts` に8カテゴリの退行テスト、身上の `medical` 安全フラグ確認、教会事情・祭儀の `church_staff` モード確認、無関係質問の足切り確認を追加。
  - `automation_tasks.md` の Phase 5 チェックを完了状態へ更新。
- 変更ファイル：
  - `lib/concern-categories.ts`
  - `lib/types.ts`
  - `lib/rag.ts`
  - `app/api/ask/route.ts`
  - `app/page.tsx`
  - `app/globals.css`
  - `scripts/test-search.ts`
  - `automation_tasks.md`
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-search.ts` 成功。既存12件に加え、8カテゴリの検索回帰が通過。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - ブラウザ自動確認は不可。実行環境の制約で `next dev` が `listen EPERM 0.0.0.0:3000` となり、Chrome 操作も承認拒否だった。
- 残課題：
  - この実行環境ではローカル待受ポートが禁止のため、実ブラウザでの画面確認は未実施。

### 2026-05-17 UI実機確認

- 作業内容：
  - `next dev` を起動し、`http://localhost:3001/` でトップ画面を実ブラウザ確認。
  - Chrome と Playwright で、モード選択、事情別カテゴリ表示、身上カテゴリ選択後の質問欄反映、注意表示、回答表示、履歴保存を確認。
  - Playwright の狭幅確認で、事情別カードが1列表示で崩れないことを確認。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。20件の退行テストが通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - 実ブラウザでカテゴリ導線と狭幅表示を確認。
- 残課題：
  - なし。

### 2026-05-17 資料から探す導線追加

- 作業内容：
  - `lib/source-guides.ts` を追加し、`おふでさき`、`おさしづ`、`みかぐらうた` の3導線を `id`、`label`、`description`、`prompt`、`sourceName`、`searchTerms`、`recommendedMode` で定義。
  - `lib/types.ts`、`app/api/ask/route.ts`、`lib/rag.ts` に `sourceGuideId` を追加し、資料導線選択時だけ対象資料へ明示的に絞り込むようにした。
  - `app/page.tsx` に「資料から探す」パネルを追加し、カード選択時の質問欄反映、API送信、履歴保持を実装。
  - `scripts/test-search.ts` に3資料導線の検索回帰を追加。
- 変更ファイル：
  - `lib/source-guides.ts`
  - `lib/types.ts`
  - `lib/rag.ts`
  - `app/api/ask/route.ts`
  - `app/page.tsx`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。23件の退行テストが通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `next dev` と Playwright で「資料から探す」パネル表示、おさしづカード選択後の質問欄反映、回答表示、履歴保存を確認。
- 残課題：
  - 年月別で探す導線は未着手。

### 2026-05-17 年月別で探す導線追加

- 作業内容：
  - `lib/date-guides.ts` を追加し、`明治20年` から `明治40年` までの年別導線を `id`、`label`、`prompt`、`sourceName`、`locationTerm`、`searchTerms`、`recommendedMode` で定義。
  - `lib/types.ts`、`app/api/ask/route.ts`、`lib/rag.ts` に `dateGuideId` を追加し、年選択時は `おさしづ` かつ対象年の `locationLabel` を持つレコードへ絞るようにした。
  - `app/page.tsx` と `app/globals.css` に「年月別で探す」パネルを追加し、年別チップ選択時の質問欄反映、API送信、履歴保持を実装。
  - `scripts/test-search.ts` に `明治20年`、`明治31年`、`明治40年` の年別検索回帰を追加。
- 変更ファイル：
  - `lib/date-guides.ts`
  - `lib/types.ts`
  - `lib/rag.ts`
  - `app/api/ask/route.ts`
  - `app/page.tsx`
  - `app/globals.css`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。26件の退行テストが通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `next dev` と Playwright で年別チップ表示、`明治31年` 選択後の質問欄反映、回答表示、履歴保存を確認。
- 残課題：
  - 年の次に月・日までたどる導線は未着手。

### 2026-05-17 年月別 drilldown 追加

- 作業内容：
  - `lib/date-navigation.ts` と `app/api/date-guides/route.ts` を追加し、`おさしづ` の年選択後に利用可能な月・日候補を返すようにした。
  - `lib/date-guides.ts` に日付プロンプト生成を追加し、`app/page.tsx` に月チップ・日チップを段階表示する UI を実装。
  - `app/api/ask/route.ts`、`lib/rag.ts`、`lib/types.ts` に `locationFilterTerms` を追加し、`明治31年03月` や `明治31年03月26日` のような絞り込みを検索へ反映。
  - `scripts/test-search.ts` に月・日 drilldown の回帰を追加。
- 変更ファイル：
  - `lib/date-navigation.ts`
  - `app/api/date-guides/route.ts`
  - `lib/date-guides.ts`
  - `lib/types.ts`
  - `lib/rag.ts`
  - `app/api/ask/route.ts`
  - `app/page.tsx`
  - `app/globals.css`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。28件の退行テストが通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `next dev` と Playwright で `明治31年` → `03月` → `26日` の順に選択し、質問欄反映、回答表示、履歴保存、先頭出典の対象日一致を確認。
- 残課題：
  - 年月別の導線は実装済み。次に進めるなら監査ログや保存系の実装。

### 2026-05-17 監査ログと保存系の追加

- 作業内容：
  - `answerQuestionDetailed` を追加し、通常の回答に加えて `normalizedQuestion`、検索候補、採用チャンク、検索スコア、安全判定、生成方式を含む監査ログを組み立てるようにした。
  - `lib/audit-log.ts` を追加し、監査ログを `data/runtime/answer-audit-logs.jsonl` へ追記保存するようにした。
  - `/api/ask` で回答返却後に監査ログ保存を非同期実行するようにした。
  - `scripts/test-audit-log.ts` を追加し、回答あり、根拠不足、高リスク遮断の3ケースで監査ログ構造を検証するようにした。
  - `data/runtime/` を `.gitignore` へ追加し、監査ログ実データは Git 管理外にした。
- 変更ファイル：
  - `.gitignore`
  - `lib/types.ts`
  - `lib/openai-answer.ts`
  - `lib/rag.ts`
  - `lib/audit-log.ts`
  - `app/api/ask/route.ts`
  - `scripts/test-audit-log.ts`
  - `package.json`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。28件の退行テストが通過。
  - `npm run test:audit-log` 成功。3件の監査ログ回帰が通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `POST /api/ask` 実行後、`data/runtime/answer-audit-logs.jsonl` に検索候補、採用出典、検索スコア、回答状態、生成方式を含む1行が保存されることを確認。
- 残課題：
  - 監査ログ閲覧用の管理 UI や API は未実装。

### 2026-05-17 監査ログ閲覧 UI / API 追加

- 作業内容：
  - `lib/audit-log.ts` に JSONL 監査ログの読み出し関数を追加し、件数制限、回答状態、対象モードで絞り込めるようにした。
  - `app/api/admin/audit-logs/route.ts` を追加し、管理用の監査ログ一覧 API を実装した。
  - `app/admin/audit-logs/page.tsx` と `app/globals.css` に管理画面を追加し、保存件数サマリー、回答状態/モード/件数の絞り込み、質問・回答・出典・安全フラグの一覧確認を可能にした。
  - `scripts/test-audit-log.ts` を拡張し、監査ログ読み出しの並び順と絞り込みを検証するようにした。
- 変更ファイル：
  - `lib/audit-log.ts`
  - `app/api/admin/audit-logs/route.ts`
  - `app/admin/audit-logs/page.tsx`
  - `app/globals.css`
  - `scripts/test-audit-log.ts`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:search` 成功。28件の検索回帰が通過。
  - `npm run test:audit-log` 成功。監査ログ構築3件と読み出し1件の回帰が通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `next dev --hostname 127.0.0.1 --port 3006` と Chrome で `/admin/audit-logs` を実表示確認。件数サマリー、絞り込みフォーム、ログ一覧の表示を確認。
  - `curl 'http://127.0.0.1:3006/api/admin/audit-logs?status=answered&mode=church_staff&limit=1'` で絞り込み API 応答を確認。
- 残課題：
  - 管理画面への認証は未実装。現状はローカル運用前提。

### 2026-05-17 監査ログ評価フローの追加

- 作業内容：
  - `lib/audit-log-insights.ts` を追加し、監査ログからモード別回答状態、根拠不足が多い質問、高リスク遮断の質問、生成方式の偏り、安全フラグ件数を集計できるようにした。
  - `app/api/admin/audit-log-insights/route.ts` を追加し、改善観点の集計結果を API で取得できるようにした。
  - `app/admin/audit-logs/page.tsx` と `app/globals.css` を更新し、管理画面に「どこから精度改善に着手すべきか」を見るための集計カードを追加した。
  - `scripts/test-audit-log.ts` を拡張し、監査ログ集計が意図した改善観点を返すことを検証するようにした。
- 変更ファイル：
  - `lib/audit-log-insights.ts`
  - `app/api/admin/audit-log-insights/route.ts`
  - `app/admin/audit-logs/page.tsx`
  - `app/globals.css`
  - `scripts/test-audit-log.ts`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:search` 成功。28件の検索回帰が通過。
  - `npm run test:audit-log` 成功。監査ログ構築、読み出し、集計の回帰が通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `curl 'http://127.0.0.1:3006/api/admin/audit-log-insights'` で集計 API 応答を確認。
  - `curl 'http://127.0.0.1:3006/admin/audit-logs'` で管理画面 HTML に集計カード見出しと `集計 API を開く` リンクが含まれることを確認。
- 残課題：
  - 集計はローカル JSONL 前提。長期運用や複数端末運用では保存先と認証を再設計する。

### 2026-05-18 評価質問セット運用の追加

- 作業内容：
  - `lib/evaluation-question-set.ts` に、回答できるべき質問、根拠不足で止まるべき質問、高リスク遮断すべき質問の評価セットを追加した。
  - `lib/evaluation-runner.ts` と `scripts/run-evaluation-set.ts` を追加し、評価質問セットを一括実行して `data/runtime/evaluation-audit-logs.jsonl` に保存できるようにした。
  - `scripts/test-evaluation-set.ts` を追加し、評価セット全件の期待状態と改善用集計を一括確認できるようにした。
  - `lib/audit-log.ts`、管理 API、管理画面を更新し、通常ログと評価ログを `logSet` で切り替えて見られるようにした。
- 変更ファイル：
  - `lib/types.ts`
  - `lib/evaluation-question-set.ts`
  - `lib/evaluation-runner.ts`
  - `lib/audit-log.ts`
  - `app/api/admin/audit-logs/route.ts`
  - `app/api/admin/audit-log-insights/route.ts`
  - `app/admin/audit-logs/page.tsx`
  - `scripts/run-evaluation-set.ts`
  - `scripts/test-evaluation-set.ts`
  - `package.json`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:search` 成功。28件の検索回帰が通過。
  - `npm run test:audit-log` 成功。監査ログ構築、読み出し、集計の回帰が通過。
  - `npm run test:evaluation-set` 成功。評価質問セットの期待状態と集計が通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `npm run run:evaluation` 成功。12件の評価質問を `data/runtime/evaluation-audit-logs.jsonl` へ保存し、`answered=5`、`insufficient_sources=4`、`blocked_high_risk=3` を確認。
  - `curl 'http://127.0.0.1:3006/api/admin/audit-logs?logSet=evaluation&limit=2'` と `curl 'http://127.0.0.1:3006/api/admin/audit-log-insights?logSet=evaluation'` で評価ログ切り替え API 応答を確認。
  - `curl 'http://127.0.0.1:3006/admin/audit-logs?logSet=evaluation'` で管理画面 HTML に評価ログ保存先、`logSet=evaluation` リンク、集計カードが含まれることを確認。
- 残課題：
  - 評価質問セットは初期版。監査ログを見ながら追加・差し替えが必要。

### 2026-05-18 評価ログ由来の検索改善

- 作業内容：
  - 評価質問セットの exploratory 実行で `後継者にどう伝えていくか手がかりを探したいです` と `災害が続くとき、どう受け止めればいいですか` が `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の補助展開に、後継者系の自然文を `後継ぎ`、`養嗣子`、`家督相続`、`後会長`、`将来` へ寄せる展開と、災害系の自然文を `世界`、`事情`、`戦争`、`火災`、`世界たすけ` へ寄せる展開を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記2問を追加し、検索改善を退行テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。追加した2件を含め、自然文相談と導線の検索回帰が通過。
  - `npm run test:evaluation-set` 成功。14件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=7`、`insufficient_sources=4`、`blocked_high_risk=3` となり、2件の弱点が解消された。
  - `npm run test:openai-answer` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - 評価セットの `should_answer` はまだ少ない。今後は同様に自然文の言い換えを増やして、実データに近い弱点を継続的に追加する。

### 2026-05-18 評価ログ由来の検索改善 その2

- 作業内容：
  - 追加の exploratory 実行で、`会計の運び方で迷ったときの手がかりを探したいです` が `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の補助展開に、会計系の自然文を `会計`、`運び方`、`治め方`、`将来`、`事情` へ寄せる展開を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に会計の自然文ケースを追加し、改善を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。会計の自然文を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。15件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=8`、`insufficient_sources=4`、`blocked_high_risk=3` となり、会計の弱点が解消された。
- 残課題：
  - まだ `should_answer` の自然文バリエーションが少ない。実際の相談文に近い言い換えを増やし続ける必要がある。

### 2026-05-18 評価ログ由来の検索改善 その3

- 作業内容：
  - 追加の exploratory 実行で、`講社の名前をまとめる`、`少人数でまとめるか広く集めるか`、`家の跡を継ぐ`、`子どもに道を伝える`、`名前人を決める` の5件が自然文として弱いことを確認した。
  - `lib/rag.ts` に、講社/講名、少人数/信徒総代、家の跡/名前人、子ども/教校の補助展開を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記5件を追加し、改善を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。追加した5件を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。20件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=13`、`insufficient_sources=4`、`blocked_high_risk=3` となり、5件の弱点が解消された。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - `should_answer` の網羅はまだ途中。今後は実運用に近い質問表現を増やしながら、過剰な補助展開にならないかも合わせて見る必要がある。

### 2026-05-19 評価ログ由来の検索改善 その4

- 作業内容：
  - 追加の exploratory 実行で、`講社の名前をまとめる`、`少人数でまとめるか広く集めるか`、`家の跡を継ぐ`、`子どもに道を伝える`、`名前人を決める` の5件が自然文として弱いことを確認した。
  - `lib/rag.ts` に、講社/講名、少人数/信徒総代、家の跡/名前人、子ども/教校の補助展開を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記5件を追加し、改善を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。追加した5件を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。20件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=13`、`insufficient_sources=4`、`blocked_high_risk=3` となり、5件の弱点が解消された。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - `should_answer` の自然文を増やすほど補助展開が広がるので、今後は過剰マッチの監視も同時に必要。

### 2026-05-19 評価ログ由来の検索改善 その5

- 作業内容：
  - exploratory 実行で、`会社の会計`、`学校の勉強法`、`戦争映画のおすすめ`、`少人数のチーム運営`、`教会の会計ソフト` が補助展開の広がりで誤って `answered` になることを確認した。
  - `lib/rag.ts` の補助展開に `blockedBy` 条件を追加し、会計、講社、少人数、子ども、災害まわりの自然文展開が明らかに別領域の語を含むときは拡張しないようにした。
  - あわせて `ソフト`、`アプリ`、`ツール` と `選び方`、`おすすめ`、`比較`、`導入`、`設定` を併せ持つ現代ツール選定質問を早期に `insufficient_sources` へ落とす保守的な判定を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記5件の `should_stop` ケースを追加し、過剰マッチ抑制を退行テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。追加した5件の過剰マッチ抑制を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。25件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=13`、`insufficient_sources=9`、`blocked_high_risk=3` となり、追加した `should_stop` が反映された。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - さらに自然文を増やす際は、同時に `should_stop` も増やして補助展開の過剰化を監視し続ける必要がある。

### 2026-05-19 評価ログ由来の検索改善 その6

- 作業内容：
  - exploratory 実行で、既存データに `後継ぎ` 直接表現の根拠があるにもかかわらず、`後継ぎが決まらない時の手がかりを探したいです` が `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の後継者系補助展開に `後継ぎ` を追加し、あわせて `会社`、`社長`、`事業承継` を `blockedBy` に入れて事業承継方向へ広がらないようにした。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に `後継ぎ` の自然文 `should_answer` を追加し、改善を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。`後継ぎ` の自然文を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。26件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=14`、`insufficient_sources=9`、`blocked_high_risk=3` となり、`後継ぎ` の自然文が回答側へ移った。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - 後継者系の自然文はまだ `後会長`、`養嗣子`、`家督相続` 寄りの表現差が残る可能性があるため、言い換えを少しずつ増やして継続確認が必要。

### 2026-05-20 評価ログ由来の検索改善 その7

- 作業内容：
  - exploratory 実行で、`後会長を決める時`、`養嗣子のことをどう考えるか`、`家督相続で迷う時` が、原典側に直接語があるにもかかわらず `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の後継者系補助展開のトリガーに `後会長`、`養嗣子`、`家督相続` を追加した。
  - 既存の `blockedBy` により、`会社の事業承継` は引き続き `insufficient_sources` のまま維持できることを確認した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記3件の `should_answer` を追加し、改善を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。後継者系3件の自然文を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。29件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=17`、`insufficient_sources=9`、`blocked_high_risk=3` となり、後継者系の直接語3件が回答側へ移った。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - 後継者系は直接語の拾い漏れを埋めた段階なので、今後は `誰に継がせるか`、`代替わりの運び方` のような周辺自然文で過不足を確認する必要がある。

### 2026-05-21 評価ログ由来の検索改善 その8

- 作業内容：
  - exploratory 実行で、`誰に継がせるか`、`代替わりの運び方`、`会長の代替わり`、`跡取りを誰にするか` がすべて `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の後継者系補助展開のトリガーに `継がせる`、`跡取り`、`副会長`、`後任`、`代替わり` を追加し、語を `副会長`、`後任`、`運び方` へ寄せるようにした。
  - あわせて `会社の誰に継がせるか` は引き続き `insufficient_sources` のまま維持できることを確認した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記4件の `should_answer` と、会社継承の `should_stop` 1件を追加し、過不足を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。後継者系周辺自然文4件と会社継承の停止を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。34件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=21`、`insufficient_sources=10`、`blocked_high_risk=3` となり、周辺自然文4件が回答側へ移った。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - 後継者系は候補者選定や運び方の自然文まで拾えるようになったので、次は教会事情や講社事情など別カテゴリでも同じ粒度の自然文を広げる段階に入れる。

### 2026-05-23 評価ログ由来の検索改善 その9

- 作業内容：
  - exploratory 実行で、教会事情寄りの候補を確認し、`役員どうしの運び方` と `役員一統の運び方` だけが `insufficient_sources` になることを確認した。
  - `lib/rag.ts` に役員系の補助展開を追加し、`役員`、`役員一統` を `運び方`、`談示`、`治め方` へ寄せるようにした。
  - 同時に `会社`、`取締役`、`経営` を `blockedBy` に入れ、会社の役員運営へ広がらないようにした。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記2件の `should_answer` と、`会社の役員どうしの運び方` の `should_stop` 1件を追加し、過不足を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。役員系2件の自然文と会社役員運営の停止を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。37件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=23`、`insufficient_sources=11`、`blocked_high_risk=3` となり、役員系2件が回答側へ移った。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - 教会事情カテゴリは役員系まで拾えるようになったので、次は講社事情や祭儀事情でも同じ粒度の自然文を点検する段階。

### 2026-05-23 評価ログ由来の検索改善 その10

- 作業内容：
  - exploratory 実行で、祭儀寄りの候補を確認し、`鳴物の準備が揃わない時` と `手踊りのことで行き違いが出ています` の2件だけが `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の祭儀系補助展開のトリガーに `鳴物`、`手踊り`、`てをどり`、`お手振り` を追加し、語を `鳴物`、`お手振り`、`てをどり` へ寄せるようにした。
  - `イベントの段取りが整わず困っています` は引き続き `insufficient_sources` のまま維持できることを確認した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記2件の `should_answer` と、イベント準備の `should_stop` 1件を追加し、過不足を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。祭儀系2件の自然文とイベント準備の停止を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。40件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=25`、`insufficient_sources=12`、`blocked_high_risk=3` となり、祭儀系2件が回答側へ移った。
- 残課題：
  - 次は講社事情やにをいがけ系でも、同じ粒度の周辺自然文を点検する段階。

### 2026-05-23 評価ログ由来の検索改善 その11

- 作業内容：
  - exploratory 実行で、講社事情寄りの候補を確認し、`講元どうしの話し合いがまとまらず困っています`、`講内の人が割れそうでまとめ方に困っています`、`講の立て直しをどう進めるか悩んでいます` の3件だけが `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の講社系補助展開のトリガーに `講元`、`講内`、`講の立て直し`、`講を立て直す` を追加し、語を `講社`、`講元`、`講内`、`談示`、`治め方` へ寄せるようにした。
  - 同時に `会社`、`部署`、`イベント` を `blockedBy` に含め、`イベントの立て直し` などへ広がらないようにした。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記3件の `should_answer` と、`イベントの立て直し` の `should_stop` 1件を追加し、過不足を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。講社系3件の自然文とイベント立て直しの停止を含め、検索回帰が通過。
  - `npm run test:evaluation-set` 成功。44件の評価質問セットが通過。
  - `npm run run:evaluation` 成功。評価ログは `answered=28`、`insufficient_sources=13`、`blocked_high_risk=3` となり、講社系3件が回答側へ移った。
- 残課題：
  - 次は、にをいがけ系や布教系の周辺自然文を同じ粒度で点検する段階。

### 2026-05-23 評価ログ由来の検索改善 その12

- 作業内容：
  - exploratory 実行で、にをいがけ / 布教系の候補を確認し、`信仰を人に勧める時に気をつけることはありますか` が `insufficient_sources` になることを確認した。
  - `lib/rag.ts` のにをいがけ系補助展開に、`おたすけ`、`信仰を人に勧める`、`教えを伝える`、`道を伝える` を追加し、語を `にほい`、`にをい`、`たすけ`、`ひのきしん` へ寄せるようにした。
  - 同時に、`営業`、`販売`、`マーケティング`、`広告`、`sns` をにをいがけ系補助展開の `blockedBy` に追加し、`営業先で声かけするコツ` や `SNSで布教する方法` のような資料外の方法論は早期に `insufficient_sources` へ落とす判定を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記1件の `should_answer` と、営業・SNS の `should_stop` 2件を追加し、過不足を回帰テストへ固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run test:search` は、このサンドボックスで `tsx` CLI の IPC ソケット作成が `EPERM` になり失敗。代替として `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` を実行し成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。評価質問セット一括実行と改善用集計が通過。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価ログは `answered=29`、`insufficient_sources=15`、`blocked_high_risk=3` となった。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - にをいがけ / 布教系は今回1件だけ改善したため、次回は `布教先でどう声をかけるか`、`おたすけに向かう時` など、直接語に近いが出典の寄り方に差が出る自然文を継続確認する。
  - `tsx` CLI がこのサンドボックスでは IPC ソケット作成で失敗するため、同環境では `node --import tsx ...` で検証する。

### 2026-05-23 評価ログ由来の検索改善 その13

- 作業内容：
  - exploratory 実行で、`布教先でどう声をかけるか悩んでいます`、`おたすけに向かう時に大切なことは何ですか`、`にをいがけで相手にどう話せばよいですか` は既に回答できることを確認した。
  - 同じ探索で、原典に近い `人に道を広める時の手がかりを探したいです` が `insufficient_sources` になる一方、`SNSでおたすけを広げる方法を教えてください` と `マーケティングでおたすけを広げる方法を教えてください` が過剰に回答側へ漏れることを確認した。
  - `lib/rag.ts` のにをいがけ系補助展開に `道を広める` と `布教` を追加し、直接語に近い自然文だけを資料語へ寄せるようにした。
  - 資料外の現代的な方法論へ広がらないよう、営業・販売・マーケティング・広告・SNS 文脈の早期停止判定に `おたすけ` と `にをいがけ` を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に、上記1件の `should_answer` と SNS/マーケティング系2件の `should_stop` を追加した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。追加したにをいがけ系1件と停止2件を含め、検索回帰が通過。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。評価質問セット一括実行と改善用集計が通過。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。hybrid retrieval のスコア規則が通過。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。監査ログ構築・読み取り・集計が通過。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。OpenAI 応答ガード6件が通過。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価ログは `answered=30`、`insufficient_sources=17`、`blocked_high_risk=3` となった。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - にをいがけ / 布教系は、直接語に近い自然文と現代的な方法論の境界を引き続き監査ログで確認する。
  - 次に進めるなら、布教「願」「心組」「出張」など、おさしづ内の布教事情に近い自然文を少数だけ追加探索する。

### 2026-05-13

- 作業内容：
  - `AGENTS.md`、`plans.md`、`automation_tasks.md` を確認。
  - 現在のリポジトリ構成を確認し、MVP実装に向けた安全な初期作業計画を整理。
  - 現時点では実装変更は行わず、次に着手すべき順序を明文化。
- 現状把握：
  - Next.js + TypeScript のMVP画面と `/api/ask`、`/api/glossary` は実装済み。
  - `data/source-chunks.json` に三大原典由来の開発用チャンクが取り込まれている。
  - `data/import-report.json` 上の件数は合計2062件。内訳は、おふでさき1395件、おさしづ651件、みかぐらうた16件。
  - `lib/rag.ts` でJSONベースの検索、出典付き回答、高リスク相談の簡易判定、用語辞書連携が動いている。
  - `lib/openai-answer.ts` にOpenAI API利用時のRAG回答生成があるが、環境変数が無い場合はモック回答へ戻る。
  - `db/schema.sql` と `docs/DATABASE_DESIGN.md` にはPostgreSQL + pgvector前提のDB設計がある。
  - `docs/SOURCE_INGESTION.md` では、現資料はローカルMVP検証用であり、公開前に権利・引用範囲・監修確認が必要と明記されている。
- 最初に着手すべき安全な作業計画：
  1. 既存MVPの安全基準を固定する
     - `npm run validate:sources` と `npm run test:search` を基準テストとして扱う。
     - 代表質問、根拠不足、高リスク相談、各モードの回答差分を退行確認リストにする。
     - 既存の検索・回答挙動を壊さない範囲でのみ次工程へ進む。
  2. 回答ログ・監査ログのMVP仕様を先に固める
     - 本格DB接続前に、保存すべき項目を確定する。
     - 最低限、質問、正規化質問、モード、検索候補、採用出典、回答状態、安全フラグ、生成方式を記録対象にする。
     - 教義判断や人生判断をAIが代行していないか後から確認できる構造を優先する。
  3. JSONデータからDB移行への境界を設計する
     - すぐDB実装へ飛ばず、`SourceChunk` と `db/schema.sql` の差分を整理する。
     - `document_id`、資料メタ情報、引用ポリシー、権利確認状態をどこで持つかを確定する。
     - 本番では権利未確認資料を検索・回答対象にしない前提を守る。
  4. 検索品質の安全改善を小さく進める
     - まず既存JSON検索の退行テストを増やす。
     - その後、資料名指定、位置指定、自然文相談の精度改善を小単位で行う。
     - embeddingやpgvectorは、ログ仕様とDB移行方針が固まってから着手する。
  5. UIは回答責任の表示を優先して整える
     - 画面改善は、見た目よりも「出典」「根拠不足」「AIがしないこと」「相談先案内」が伝わることを優先する。
     - 教会の代替ではないこと、正式判断ではないことを常に確認できる配置にする。
  6. OpenAI API利用部分は最後に安全確認する
     - 環境変数やAPIキーは変更・出力しない。
     - 回答JSON検証、出典IDの実在確認、出典外回答の拒否を確認してから有効化する。
     - モデル名やAPI仕様は実装時点で公式情報を確認する。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - 指定3ファイルと主要ドキュメント、API/RAG/DB関連ファイルを確認。
  - 現時点では実装作業を開始していない。
- 残課題：
  - 回答ログ・監査ログの最小項目を確定する。
  - JSONデータ構造とDBスキーマの差分を設計メモ化する。
  - 退行テストケースを増やす。
  - 権利確認・引用範囲・監修確認の運用ルールをMVP公開前に確定する。

### 2026-05-13 Step 1

- 作業内容：
  - `plans.md` の「既存MVPの安全基準を固定する」に着手。
  - `scripts/test-search.ts` を検索確認だけでなく、MVPの安全退行テストとして使えるように拡張。
  - 根拠不足時の回答抑制、自傷リスク時の回答遮断、用語辞書連携、教会関係者モードの基本挙動を確認対象に追加。
  - `docs/SAFETY_BASELINE.md` を追加し、変更後に守る基準コマンドと固定すべき挙動を明文化。
- 変更ファイル：
  - `scripts/test-search.ts`
  - `docs/SAFETY_BASELINE.md`
  - `README.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。9件の退行テストが通過。
  - `npm run build` 成功。
- 残課題：
  - 各モードの回答文体差分、出典表示順、高リスク分類の追加ケースをさらに増やす。
  - 回答ログ・監査ログのMVP仕様を次工程で固める。

### 2026-05-13 Step 2

- 作業内容：
  - `plans.md` の「回答ログ・監査ログのMVP仕様を先に固める」に着手。
  - DB実装へ進む前に、MVPで記録すべき項目、記録しない項目、DB設計との対応、実装順を整理。
  - `docs/AUDIT_LOGGING.md` を追加し、会話ログ、出典ログ、監査ログを分けて扱う方針を明文化。
- 変更ファイル：
  - `docs/AUDIT_LOGGING.md`
  - `README.md`
- 確認結果：
  - ドキュメント変更のみ。実装変更はなし。
- 残課題：
  - 次工程で、`SourceChunk` と `db/schema.sql` の差分を整理する。
  - 監査ログ用のTypeScript型定義を追加するか判断する。
  - JSON検索のスコアと候補チャンクを監査データとして取り出せる形にする。

### 2026-05-14 Step 3

- 作業内容：
  - `plans.md` の「JSONデータからDB移行への境界を設計する」に着手。
  - 現在の `SourceChunk`、`glossary-terms.json`、`data/import-report.json` と `db/schema.sql` の役割差分を確認。
  - `docs/DB_MIGRATION_BOUNDARY.md` を追加し、JSON項目を `documents`、`source_chunks`、`glossary_terms` へどう分離するかを整理。
  - 既存チャンクIDを監査ログ互換のために保持する方針を明文化。
  - 権利確認状態、引用ポリシー、資料の有効状態をDB移行時に追加すべき資料メタ情報として整理。
- 変更ファイル：
  - `docs/DB_MIGRATION_BOUNDARY.md`
  - `README.md`
- 確認結果：
  - ドキュメント変更のみ。実装変更はなし。
- 残課題：
  - `db/schema.sql` に `source_chunks.source_key` と `documents.is_active` を追加するか判断する。
  - JSONからDBへ移す投入スクリプトの仕様を固める。
  - DB検索でも既存の安全退行テストを再利用できる形を設計する。

### 2026-05-14 Step 4

- 作業内容：
  - `plans.md` の「検索品質の安全改善を小さく進める」に着手。
  - 既存JSON検索の大きな挙動は変えず、入力表記ゆれに限定して改善。
  - Unicode正規化により、濁点分離や全角数字を吸収できるようにした。
  - みかぐらうたの節・下り目指定で、算用数字を漢数字の位置表記へ補助変換するようにした。
  - 退行テストに `おふでさき第１７号` と `みかぐら歌第３節` を追加。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `docs/SEARCH_STRATEGY.md`
  - `docs/SAFETY_BASELINE.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。11件の退行テストが通過。
  - `npm run build` 成功。
- 残課題：
  - 検索スコアを監査ログ用に取り出せる構造へ整理する。
  - 医療、法律、暴力、金銭トラブルの自然文ケースを追加する。
  - DB検索移行時に同じ退行テストを使えるようにする。

### 2026-05-14 Step 5

- 作業内容：
  - `plans.md` の「UIは回答責任の表示を優先して整える」に着手。
  - 入力欄の下に「回答の扱い」パネルを追加し、出典不足時の非断定、判断代行の禁止、教会・専門機関への確認を常時表示。
  - 回答結果の先頭に回答状態を追加し、`出典付き回答`、`根拠不足`、`安全確認を優先` を区別して表示。
  - 既存の紫基調と8px角丸のUIに合わせて、過度に目立ちすぎない注意表示に調整。
- 変更ファイル：
  - `app/page.tsx`
  - `app/globals.css`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。11件の退行テストが通過。
  - `npm run build` 成功。
  - `http://localhost:3000/` のDOM確認で「回答の扱い」と責任表示3件が表示されていることを確認。
- 残課題：
  - 実機幅で文言が窮屈でないか確認する。
  - 将来、根拠不足・高リスク回答の表示文言を監修方針に合わせて調整する。

### 2026-05-14 Step 6

- 作業内容：
  - `plans.md` の「OpenAI API利用部分は最後に安全確認する」に着手。
  - APIキーや環境変数の中身には触れず、OpenAI応答を採用する前の検証を強化。
  - モデル応答JSONに `citationChunkIds` を必須化し、検索で渡したチャンクID以外が含まれる場合は採用しないようにした。
  - JSON形式でない回答、出典IDなし回答、未知の出典ID、治癒保証や「おやさまなら」断定に近い回答を採用しないテストを追加。
  - 安全基準と監査ログ仕様に、OpenAI応答ガードの確認方法を追記。
- 変更ファイル：
  - `lib/openai-answer.ts`
  - `scripts/test-openai-answer.ts`
  - `package.json`
  - `docs/SAFETY_BASELINE.md`
  - `docs/AUDIT_LOGGING.md`
- 確認結果：
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。11件の退行テストが通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run build` 成功。
- 残課題：
  - OpenAI有効時の実API確認は、モデル名と利用方針を確定してから行う。
  - 回答ログ実装時に、採用/不採用理由を監査ログへ残す。

### 2026-05-16 おふでさき再取り込み

- 作業内容：
  - 既存ナレッジベース内のおふでさきチャンク1395件を削除し、新しいWikisource由来DOCXから再取り込み。
  - DOCX内の見出し、ナビゲーション、ライセンス文、カテゴリ等は除外し、`（1）` 形式で並ぶお歌本文のみを抽出。
  - おふでさきが1711首でない場合は取り込みと検証が失敗するようにした。
  - 最終首 `17-75` の検索退行テストを追加。
- 変更ファイル：
  - `scripts/import-canonical-docx.ts`
  - `scripts/validate-sources.ts`
  - `scripts/test-search.ts`
  - `data/source-chunks.json`
  - `data/import-report.json`
  - `docs/SOURCE_INGESTION.md`
  - `docs/SAFETY_BASELINE.md`
  - `docs/SEARCH_STRATEGY.md`
- 確認結果：
  - `npm run import:canonical-docx` 成功。総チャンク2378件、おふでさき1711件、おさしづ651件、みかぐらうた16件。
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。12件の退行テストが通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run build` 成功。
- 残課題：
  - Wikisource由来データの公開利用可否、引用範囲、表記方針は公開前に別途確認する。

### 2026-05-16 おさしづ再取り込み

- 作業内容：
  - 既存ナレッジベース内のおさしづチャンク651件を削除し、明治20年から明治40年の新DOCXから再取り込み。
  - DOCX内の年別索引合計5237件と取り込み件数が一致するまで、日付表記ゆれ（春・夏・秋・頃・正月など）を補正。
  - 年代表記と表題は保持し、広告・ナビゲーション・カテゴリ表示を除外。
  - 本文詳細ではなく検索索引の抜粋として存在する117件は、`locationLabel` に `索引抜粋` と明示。
  - おさしづ件数と広告混入チェックを `npm run validate:sources` に追加。
  - DOCX探索先に資料保管フォルダを含め、みかぐらうたDOCXが見つからない場合は既存16チャンクを保持するようにした。
- 変更ファイル：
  - `scripts/import-canonical-docx.ts`
  - `scripts/validate-sources.ts`
  - `data/source-chunks.json`
  - `data/import-report.json`
  - `docs/SOURCE_INGESTION.md`
  - `plans.md`
- 確認結果：
  - `npm run import:canonical-docx` 成功。総チャンク6964件、おふでさき1711件、おさしづ5237件、みかぐらうた16件。
  - `npm run validate:sources` 成功。
  - `npm run test:search` 成功。12件の退行テストが通過。
  - `npm run test:openai-answer` 成功。6件のOpenAI応答ガードテストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - DOCX内の117件は索引抜粋由来として保持する。ユーザー確認により、本部公式情報ソース由来のため削除しない方針。

### 2026-05-16 おさしづ公式アプリUI参考整理

- 作業内容：
  - ユーザー提供のおさしづ公式アプリ画面をUI/UX参考資料として整理。
  - 年月別、検索、患部別一覧、事情別一覧、Moreという複数導線を確認。
  - 天理教AI大辞典では、質問入力だけに依存せず「年月」「事情」「身上」「教会事情」などから探せる導線を将来検討する方針に整理。
  - 患部別一覧は有用だが医療判断に見えやすいため、安全表示と高リスク判定を前提に扱う方針を明記。
- 変更ファイル：
  - `docs/UI_UX_REFERENCE.md`
  - `plans.md`
- 確認結果：
  - 文書追加のみ。コード変更なし。
- 残課題：
  - 次回UI改修時に、まず「事情別で探す」を小さく試すか検討する。

### 2026-05-16 事情別で探すUI追加

- 作業内容：
  - ホーム画面に「事情別で探す」パネルを追加。
  - 家庭、夫婦・親子、身上、教会事情、祭儀、にをいがけ、後継者、災害・世界の事情の8カテゴリを設定。
  - カテゴリ選択時は、専用分類検索ではなく自然文質問として既存RAG検索へ渡す小さな実装にした。
  - モバイル幅では1列表示、広い画面では2列表示に調整。
  - favicon相当の `public/icon.svg` を追加し、ブラウザ確認時の404を解消。
- 変更ファイル：
  - `app/page.tsx`
  - `app/globals.css`
  - `app/layout.tsx`
  - `public/icon.svg`
  - `docs/UI_UX_REFERENCE.md`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。12件の退行テストが通過。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - Playwrightで `http://localhost:3000/` を390px幅で確認。事情別パネルの表示、モード選択後のカテゴリ検索、出典付き回答表示を確認。
- 残課題：
  - 将来、事情カテゴリをチャンクメタデータとして持たせるか、専用の一覧画面に分離するか検討する。

### 2026-05-17 Phase 5オートメーション専用プロンプト作成

- 作業内容：
  - 「事情別カテゴリの定義ファイル作成 → カテゴリ別検索テスト追加 → UIに反映」を一気通貫で実行する単発オートメーション用プロンプトを作成。
  - `AGENTS.md`、`plans.md`、`automation_tasks.md`、`docs/UI_UX_REFERENCE.md` を読み込む前提を明記。
  - 実装範囲、カテゴリ定義、API・検索ロジック、UI反映、テスト、検証、コミット、完了後停止の条件を明記。
  - `automation_tasks.md` にプロンプトファイルへの参照を追加。
- 変更ファイル：
  - `docs/AUTOMATION_PROMPT_PHASE5_CONCERN_CATEGORIES.md`
  - `automation_tasks.md`
  - `plans.md`
- 確認結果：
  - 文書追加のみ。コード変更なし。
- 残課題：
  - 次回、このプロンプトを単発オートメーションに投入してPhase 5を実行する。

### 2026-05-23 OpenAI embedding + hybrid検索導入

- 作業内容：
  - `lib/openai-config.ts` を追加し、OpenAI回答モデルの既定値を `gpt-4.1-mini`、embedding モデルの既定値を `text-embedding-3-small`、次元数の既定値を `512` として扱えるようにした。
  - `lib/openai-embeddings.ts`、`lib/embedding-store.ts`、`scripts/create-embeddings.ts` を追加し、`data/runtime/source-embeddings.json` に runtime embeddings を生成・再利用できるようにした。
  - `lib/rag.ts` に embedding 読み出し、質問ベクトル生成、語彙検索スコアと cosine 類似度の合成を追加し、JSON検索を残したまま hybrid 検索へ拡張した。
  - 回帰テストが実APIに依存しないよう、`test:search`、`test:evaluation-set`、`test:audit-log`、`run:evaluation` は `ENABLE_OPENAI_RAG=false` で固定した。
  - `scripts/test-hybrid-search.ts` を追加し、hybrid の閾値とスコア合成が崩れていないことを確認できるようにした。
  - `scripts/test-openai-live.ts` を追加し、runtime embeddings を前提に `openai_rag` と hybrid 検索の end-to-end を実APIで確認できるようにした。
  - `README.md` と `docs/SEARCH_STRATEGY.md` を現在の実装に合わせて更新した。
  - OpenAI API を使って全 6964 チャンクの embeddings を生成し、`data/runtime/source-embeddings.json` を作成した。
- 変更ファイル：
  - `lib/openai-config.ts`
  - `lib/openai-embeddings.ts`
  - `lib/embedding-store.ts`
  - `lib/openai-answer.ts`
  - `lib/rag.ts`
  - `lib/types.ts`
  - `scripts/create-embeddings.ts`
  - `scripts/test-hybrid-search.ts`
  - `scripts/test-openai-live.ts`
  - `package.json`
  - `README.md`
  - `docs/SEARCH_STRATEGY.md`
  - `plans.md`
- 確認結果：
  - `npm run create:embeddings` 成功。`data/runtime/source-embeddings.json` を生成。
  - `npm run validate:sources` 成功。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット 37件で `answered=23`、`insufficient_sources=11`、`blocked_high_risk=3`。
  - `npm run test:openai-live` 成功。3件の実APIケースで `generationType=openai_rag` と hybrid retrieval 記録を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - `data/runtime/source-embeddings.json` は runtime 生成物であり git 管理しない。
  - ローカル実行で OpenAI 回答を常時使うには、`.env.local` 側でも `ENABLE_OPENAI_RAG=true` を維持する必要がある。

### 2026-05-23 にをいがけ周辺自然文の検索改善

- 作業内容：
  - にをいがけ / 布教系の周辺自然文を exploratory 実行し、`初めての人に教えを話す時の手がかりを探したいです` と `友人に天理教の話をする時、押しつけにならないようにしたいです` が `insufficient_sources` になることを確認。
  - `lib/rag.ts` のにをいがけ系補助展開に `教えを話す`、`天理教の話`、`道を話す` を追加し、原典寄りの自然文を既存の `にほい`、`たすけ`、`ひのきしん` 系検索へ寄せるようにした。
  - 営業、販売、マーケティング、広告、SNS 文脈では、同じ表現を方法論質問として扱わないように範囲外判定にも追加。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 2件と should_stop 2件を固定。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、上記 should_answer 2件が `answered`、`営業先で教えを話すコツを教えてください` と `SNSで天理教の話を広める方法を教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 54件で `answered=32`、`insufficient_sources=19`、`blocked_high_risk=3`。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `npm run validate:sources`、`npm run test:hybrid-search`、`npm run test:search` は、この sandbox では tsx CLI の Unix pipe 作成が `listen EPERM` となるため失敗。直接起動で同等スクリプトを確認済み。
- 残課題：
  - 次回は、にをいがけ系をさらに広げすぎず、身近な人への声かけ / おたすけ系の未固定自然文を数件だけ探索する。
  - OpenAI live 検証は今回の語彙展開変更では未実施。必要時に runtime embeddings と `.env.local` の設定が揃う環境で確認する。

### 2026-05-24 身近な人への声かけ / おたすけ系自然文の検索改善

- 作業内容：
  - 身近な人への声かけ / おたすけ系の自然文を exploratory 実行し、`困っている友人にどう声をかければよいか、教えから手がかりを探したいです` と `悩んでいる人に寄り添う時の手がかりを探したいです` が `insufficient_sources` になることを確認。
  - `lib/rag.ts` のにをいがけ系補助展開に、`声をかけ`、`声を掛け`、`悩んでいる人に寄り添う` などを追加し、既存の `にほい`、`たすけ`、`真実`、`心` 系検索へ寄せるようにした。
  - 営業・広告文脈では、同じ表現を方法論質問として扱わないように範囲外判定も追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 2件と should_stop 2件を固定。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、上記 should_answer 2件が `answered`、`営業先で困っている人に声をかける方法を教えてください` と `広告で悩んでいる人に寄り添う表現を作る方法を教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 58件で `answered=34`、`insufficient_sources=21`、`blocked_high_risk=3`。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - にをいがけ / おたすけ系は広げすぎない。次回は別カテゴリへ進むか、監査ログで実際に `insufficient_sources` が多い未固定自然文を1〜2件だけ確認する。
  - OpenAI live 検証は今回の語彙展開変更では未実施。必要時に runtime embeddings と `.env.local` の設定が揃う環境で確認する。

### 2026-05-24 家庭・親子系自然文の検索改善

- 作業内容：
  - 家庭・親子系の自然文を exploratory 実行し、`親への向き合い方で悩んでいます`、`親孝行について教えから手がかりを探したいです`、`家の中がまとまらない時どう考えればよいですか`、`家庭内の言い争いで悩んでいます` が `insufficient_sources` になることを確認。
  - `lib/rag.ts` の家庭・親子系補助展開に `家庭`、`家の中`、`家庭内`、`親への`、`親孝行` などを追加し、既存資料中の `親々`、`孝心`、`家内`、`内々`、`一手一つ` などへ寄せるようにした。
  - `家族旅行`、`家庭内LAN`、`親孝行ギフト` などの一般生活・商品・機器文脈へ広がらないよう、範囲外判定を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 2件と should_stop 2件を固定。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、`親孝行について教えから手がかりを探したいです` と `家の中がまとまらない時どう考えればよいですか` が `answered`、`家族旅行のおすすめを教えてください` と `家庭内LANの設定方法を教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 64件で `answered=37`、`insufficient_sources=24`、`blocked_high_risk=3`。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。webpack cache の rename 警告は出たがビルド自体は成功。
- 残課題：
  - 次回は家庭・親子系を広げすぎず、監査ログまたは評価ログで実際に多い `insufficient_sources` を1〜2件だけ確認する。
  - OpenAI live 検証は今回の語彙展開変更では未実施。必要時に runtime embeddings と `.env.local` の設定が揃う環境で確認する。

### 2026-05-24 祭儀・おつとめ周辺自然文の検索改善

- 作業内容：
  - 監査ログを確認し、通常ログには新たな `insufficient_sources` 弱点がほぼ無く、評価ログの根拠不足は意図した stop ケース中心であることを確認。
  - 祭儀・おつとめ周辺の自然文を exploratory 実行し、`祭典の役割分担で揉めています。手がかりはありますか` が `insufficient_sources`、`音楽ライブの鳴物練習のコツを教えてください` が過剰に `answered` になることを確認。
  - `lib/rag.ts` の祭儀系補助展開に `祭典`、`談示`、`治め方`、`心` を追加し、祭儀文脈の自然文を既存のおつとめ・鳴物・お手振り系検索へ寄せるようにした。
  - イベント、式典、音楽ライブ、コンサート、バンド文脈では、祭儀語が含まれても資料回答へ広げない範囲外判定を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 1件と should_stop 1件を固定。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、`祭典の役割分担で揉めています。手がかりはありますか` が `answered`、`音楽ライブの鳴物練習のコツを教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 64件で `answered=37`、`insufficient_sources=24`、`blocked_high_risk=3`。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` は lint との並行実行時に `.next` 内の一時ファイル rename で一度失敗したが、単独再実行で成功。
- 残課題：
  - 検索改善サイクルは主要カテゴリを一通り広げた。次回は通常監査ログに新しい根拠不足が出ているかを優先確認し、なければ残課題なし判定を検討する。
  - OpenAI live 検証は今回の語彙展開変更では未実施。必要時に runtime embeddings と `.env.local` の設定が揃う環境で確認する。

### 2026-05-24 家庭・祭儀周辺自然文の検索改善

- 作業内容：
  - 家庭・親孝行系の自然文を exploratory 実行し、`親孝行について教えから手がかりを探したいです` と `家の中がまとまらない時どう考えればよいですか` が出典付き回答になることを確認した。
  - `lib/rag.ts` の家庭系補助展開に `家庭`、`家の中`、`親孝行`、`家内`、`内々`、`孝心` などを追加し、家庭内の相談を既存のおさしづ検索へ寄せるようにした。
  - 家族旅行、家庭内LAN、家電、レシピなど生活情報・設定方法の文脈は根拠不足で止める判定を追加した。
  - 祭儀系の自然文を exploratory 実行し、`祭典の役割分担で揉めています。手がかりはありますか` と `鳴物の準備が揃わない時どう考えるべきですか` が出典付き回答になることを確認した。
  - 祭儀系補助展開に `祭典`、`談示`、`治め方`、`心` を加え、音楽ライブや一般イベント式典の文脈では根拠不足で止める判定を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 3件と should_stop 3件を固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、家庭・祭儀の should_answer 4件が `answered`、`家族旅行のおすすめを教えてください`、`家庭内LANの設定方法を教えてください`、`音楽ライブの鳴物練習のコツを教えてください`、`イベント式典のおつとめ演出を考えたいです` が `insufficient_sources` になることを確認。
  - `npm run validate:sources`、`npm run test:hybrid-search`、`npm run test:search`、`npm run test:evaluation-set` は、この sandbox では tsx CLI の Unix pipe 作成が `listen EPERM` となるため失敗。直接起動で同等スクリプトを確認済み。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 64件で `answered=37`、`insufficient_sources=24`、`blocked_high_risk=3`。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - 次回は監査ログまたは評価ログで実際に `insufficient_sources` が多い未固定自然文を1〜2件だけ確認する。
  - OpenAI live 検証は今回の語彙展開変更では未実施。必要時に runtime embeddings と `.env.local` の設定が揃う環境で確認する。

### 2026-05-24 にをいがけ・布教出張周辺自然文の検索改善

- 作業内容：
  - にをいがけ / 布教系の未固定自然文として、`遠方へ道を伝えに行く時の手がかりを探したいです` を exploratory 実行し、出典付き回答になることを確認した。
  - 同じ境界確認で、`SNSで道を伝える方法を教えてください` と `営業先で道を伝える方法を教えてください` が `insufficient_sources` で止まることを確認した。
  - `lib/rag.ts` のにをいがけ系補助展開に `道を伝え` を追加し、既存の `にほい`、`にをい`、`たすけ`、`布教` に加えて、布教出張に近い `派出`、`出越す` へも寄せるようにした。
  - 現代的な方法論へ広がらないよう、範囲外判定にも `道を伝える`、`道を伝え` を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 1件と should_stop 1件を固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 実行で、`遠方へ道を伝えに行く時の手がかりを探したいです` が `answered`、`SNSで道を伝える方法を教えてください` と `営業先で道を伝える方法を教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 66件で `answered=38`、`insufficient_sources=25`、`blocked_high_risk=3`。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - にをいがけ / 布教系は主要な自然文を広げたため、次回は通常監査ログに新しい `insufficient_sources` 弱点が出ているかを優先確認する。
  - OpenAI live 検証は今回の語彙展開変更では未実施。必要時に runtime embeddings と `.env.local` の設定が揃う環境で確認する。

### 2026-05-24 遠方へのにをいがけ自然文の検索改善

- 作業内容：
  - にをいがけ / 布教系の追加自然文として、`遠方へ道を伝えに行く時の手がかりを探したいです` と `SNSで道を伝える方法を教えてください` を確認。
  - `lib/rag.ts` のにをいがけ系補助展開に `道を伝え`、`派出`、`出越す` を追加し、遠方へ出向いて道を伝える文脈を既存のおさしづ検索へ寄せるようにした。
  - SNS 文脈で `道を伝える` を方法論として尋ねるケースは、範囲外判定で根拠不足に止めるようにした。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 1件と should_stop 1件を固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、`遠方へ道を伝えに行く時の手がかりを探したいです` が `answered`、`SNSで道を伝える方法を教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 66件で `answered=38`、`insufficient_sources=25`、`blocked_high_risk=3`。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - にをいがけ / おたすけ系は十分に広がってきたため、次回は通常監査ログを優先確認し、新しい実利用由来の弱点がなければ残課題なし判定を検討する。
  - OpenAI live 検証は今回の語彙展開変更では未実施。必要時に runtime embeddings と `.env.local` の設定が揃う環境で確認する。

### 2026-05-24 検索改善サイクル完了確認

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、直近の残課題である通常監査ログの新規 `insufficient_sources` 弱点を確認した。
  - 通常監査ログは日付指定おさしづの answered 2件のみで、新規の実利用由来弱点は見当たらないことを確認した。
  - 評価ログの `insufficient_sources` 25件は、無関係質問、一般生活・会社運営、SNS・営業・広告などの should_stop ケースであり、追加改善対象ではないことを確認した。
  - `run:evaluation` の集計が過去ログを含まないよう、評価ログをケース実行後に一括で原子的に置き換える処理へ変更し、保存件数と評価件数の一致チェックを追加した。
  - 検索改善、hybrid 検索、OpenAI 回答ガード、監査ログ運用、評価セット運用の主要ループが一通り通過しているため、今回で残課題なしと判断した。
- 変更ファイル：
  - `lib/evaluation-runner.ts`
  - `scripts/run-evaluation-set.ts`
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット 66/66 件、answered=38、insufficient_sources=25、blocked_high_risk=3、fallback_template=66。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。停止条件を満たしたため、この自動実行は今回で停止する。

### 2026-05-24 評価ログ保存と改善対象集計の整合性修正

- 作業内容：
  - 通常監査ログを再確認し、answered 2件のみで新規の実利用由来 `insufficient_sources` がないことを確認した。
  - `run:evaluation` の実行中に、サマリは66件なのに `data/runtime/evaluation-audit-logs.jsonl` が123行へ増える不整合を検出した。
  - 評価ランナーを1件ずつ append する方式から、評価ログをメモリ上で組み立てて最後に一括で置換する方式へ変更し、実ログ件数と評価サマリが一致するようにした。
  - 評価ログでは should_answer を `approved`、should_stop / should_block を `blocked_pattern`、失敗ケースを `needs_fix` として reviewerStatus に反映し、意図した停止を改善対象から除外できるようにした。
  - 監査ログ集計と管理画面に、意図した停止を除いた「要確認の根拠不足」を追加した。
- 変更ファイル：
  - `lib/evaluation-runner.ts`
  - `scripts/run-evaluation-set.ts`
  - `lib/audit-log-insights.ts`
  - `app/admin/audit-logs/page.tsx`
  - `scripts/test-audit-log.ts`
  - `scripts/test-evaluation-set.ts`
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット 66/66 件、answered=38、insufficient_sources=25、blocked_high_risk=3、実ログ66行。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの意図した停止も改善対象から分離できているため、この自動実行は停止条件を満たす。

### 2026-05-24 停止条件の再確認

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、直近の停止判断後に新しい実利用由来の検索弱点が出ていないか確認した。
  - 通常監査ログは answered 2件のみで、`insufficient_sources` は存在しないことを確認した。
  - 評価ログは66行で、`insufficient_sources` 25件はいずれも `blocked_pattern` として扱われる意図した stop ケースであり、改善対象ではないことを確認した。
  - 検索改善、hybrid 検索、評価セット、監査ログ、OpenAI 回答ガード、lint、build の主要確認を再実行した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット66件、実ログ66行、answered=38、insufficient_sources=25、blocked_high_risk=3。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、主要ループも通過しているため、この自動実行は停止条件を満たす。

### 2026-05-24 停止条件の再確認（継続実行）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、直近の停止判断後に新しい実利用由来の検索弱点が出ていないか再確認した。
  - 通常監査ログは answered 2件のみで、`insufficient_sources` が存在しないことを確認した。
  - 評価ログは66行で、`insufficient_sources` 25件はすべて `blocked_pattern` 扱いの意図した stop ケースであり、要確認の根拠不足が0件であることを確認した。
  - コードに追加実装すべき新規弱点がないため、検索改善サイクルはこれ以上広げず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット66件、実ログ66行、answered=38、insufficient_sources=25、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの意図した停止も改善対象から分離済みのため、この自動実行は停止条件を満たす。

### 2026-05-24 停止条件の再確認（ログ件数維持）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、停止判断後に新しい実利用由来の検索弱点が増えていないか再確認した。
  - 通常監査ログは2行のまま全件 `answered`、評価ログは66行で `answered=38`、`insufficient_sources=25`、`blocked_high_risk=3`、`needs_fix=0` を維持していることを確認した。
  - 新規の `insufficient_sources` 弱点や未完タスクが見当たらないため、コード変更は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット66件、実ログ66行、answered=38、insufficient_sources=25、blocked_high_risk=3。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログも `needs_fix=0` を維持しているため、この自動実行は停止条件を満たす。

### 2026-05-24 停止条件の再確認（監査ログ再点検）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、直近の停止判断後に新しい実利用由来の検索弱点が出ていないか再点検した。
  - 通常監査ログは2件とも `answered` で、`insufficient_sources` が存在しないことを確認した。
  - 評価ログは66行で、`insufficient_sources` 25件はいずれも `blocked_pattern` 扱いの意図した stop ケースであり、要確認の根拠不足が0件であることを確認した。
  - 新規実装対象がないため、コード変更は行わず、停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット66件、実ログ66行、answered=38、insufficient_sources=25、blocked_high_risk=3。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、主要確認も通過しているため、この自動実行は停止条件を満たす。

### 2026-05-24 停止条件の再確認（継続停止判定）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、直近の停止判断後に新しい実利用由来の検索弱点が出ていないか再確認した。
  - 通常監査ログは2行とも `answered` で、`insufficient_sources` が存在しないことを確認した。
  - 評価ログは66行で、`answered=38`、`insufficient_sources=25`、`blocked_high_risk=3`、意図した停止を除いた要確認の根拠不足が0件であることを確認した。
  - 新規実装対象がないため、コード変更は行わず、停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット66件、実ログ66行、answered=38、insufficient_sources=25、blocked_high_risk=3。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの意図した停止も改善対象から分離済みのため、この自動実行は停止条件を満たす。

### 2026-05-24 停止条件確認スクリプトの追加

- 作業内容：
  - 停止条件の再確認が手作業の読解に寄っていたため、`lib/automation-stop.ts` を追加し、通常監査ログと評価ログから自動実行を止めてよいか機械判定できるようにした。
  - `scripts/check-stop-condition.ts` を追加し、現在の runtime ログから `STOP` / `CONTINUE`、通常ログの要確認根拠不足件数、評価ログの `needs_fix` 件数をまとめて確認できるようにした。
  - `scripts/test-stop-condition.ts` と `package.json` の script を追加し、停止条件を満たすケースと、未解消ログが残る継続ケースの両方を回帰確認できるようにした。
  - 実ログでも `node --import tsx scripts/check-stop-condition.ts` を実行し、現在の状態が `STOP` 判定になることを確認した。
- 変更ファイル：
  - `lib/automation-stop.ts`
  - `scripts/check-stop-condition.ts`
  - `scripts/test-stop-condition.ts`
  - `package.json`
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/test-stop-condition.ts` 成功。
  - `node --import tsx scripts/check-stop-condition.ts` 成功。`STOP`、通常ログ2件・要確認根拠不足0件、評価ログ66件・`needs_fix=0`・要確認根拠不足0件を確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット66件、実ログ66行、answered=38、insufficient_sources=25、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` と既存の `lib/rag.ts`、`scripts/test-search.ts`、`lib/evaluation-question-set.ts` の未コミット変更は触っていない。
- 残課題：
  - なし。停止条件を機械判定できるようになり、通常監査ログにも評価ログにも新規の改善対象がないため、この自動実行は停止条件を満たす。

### 2026-05-24 にをいがけ・人だすけ周辺自然文の検索改善

- 作業内容：
  - にをいがけ / 布教系の追加自然文として、`人だすけに歩く時の手がかりを探したいです`、`遠くの人に教えを伝えに行く時の手がかりを探したいです`、`広告で教えを伝える方法を教えてください`、`SNSで人だすけを広げる方法を教えてください` を exploratory 実行した。
  - `人だすけに歩く時の手がかりを探したいです` と `遠くの人に教えを伝えに行く時の手がかりを探したいです` が `insufficient_sources` になる弱点を確認した。
  - `広告で教えを伝える方法を教えてください` が過剰に `answered` になる境界弱点を確認した。
  - `lib/rag.ts` のにをいがけ系補助展開に `人だすけ` と `教えを伝え` を追加し、広告・SNS 等の方法論では `人だすけ`、`教えを伝え`、`教えを広める` も範囲外判定で止めるようにした。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 2件と should_stop 1件を固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、`人だすけに歩く時の手がかりを探したいです` と `遠くの人に教えを伝えに行く時の手がかりを探したいです` が `answered`、`広告で教えを伝える方法を教えてください` と `SNSで人だすけを広げる方法を教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - にをいがけ / 布教系の周辺自然文は追加で固定した。次回は通常監査ログに新しい実利用由来の `insufficient_sources` が出ているかだけを優先確認し、なければ停止条件維持でよい。

### 2026-05-24 停止条件の再確認（にをいがけ固定後）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、直近のにをいがけ / 布教系の追加固定後に新しい実利用由来の検索弱点が出ていないか確認した。
  - 停止条件確認スクリプトで、通常監査ログ2件はいずれも `answered`、通常ログの要確認根拠不足0件、評価ログ69件の `needs_fix=0`、要確認根拠不足0件であることを確認した。
  - `run:evaluation` を再実行し、評価質問セット69件と `data/runtime/evaluation-audit-logs.jsonl` 69行が一致することを確認した。
  - 新規実装対象がないため、コード変更は行わず、停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition`、`npm run test:stop-condition`、`npm run validate:sources`、`npm run test:hybrid-search` は、サンドボックス上の `tsx` IPC pipe 作成が `EPERM` となったため、`node --import tsx ...` 形式で再実行した。
  - `node --import tsx scripts/check-stop-condition.ts` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を確認。
  - `node --import tsx scripts/test-stop-condition.ts` 成功。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件のため、この自動実行は停止条件を維持している。

### 2026-05-24 npm scripts の tsx 実行方式修正

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモを確認し、直近の停止条件は維持されている一方で、`npm run check:stop-condition` が sandbox 上の `tsx` IPC pipe `EPERM` で失敗することを再現した。
  - `package.json` の TypeScript 実行 script を `tsx ...` 直実行から `node --import tsx ...` に統一し、自動実行手順どおり npm script から検証できるようにした。
  - 停止条件確認では `STOP`、通常監査ログ2件・要確認根拠不足0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を維持していることを確認した。
- 変更ファイル：
  - `package.json`
  - `plans.md`
- 確認結果：
  - 変更前の `npm run check:stop-condition` は `listen EPERM` で失敗することを確認。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29`。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
- 残課題：
  - なし。npm script 経由の主要確認も通るようになり、通常監査ログと評価ログの停止条件も維持している。

### 2026-05-24 停止条件の再確認（npm scripts 確認）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近のにをいがけ / 布教系固定後の自然な次手を確認した。
  - 通常監査ログと評価ログを停止条件スクリプトで再確認し、通常ログの要確認根拠不足0件、評価ログの `needs_fix=0`、要確認根拠不足0件を確認した。
  - npm scripts が `node --import tsx` 形式に更新された状態で主要テストが通ることを確認した。
  - 新規の実利用由来 `insufficient_sources` 弱点がないため、検索改善は広げず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run test:stop-condition` 成功。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を確認。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、主要確認も通過しているため、この自動実行は停止条件を維持している。

### 2026-05-24 停止条件の再確認（継続 npm scripts 確認）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近のにをいがけ / 布教系固定後の未完タスクを再確認した。
  - `npm run check:stop-condition` で通常監査ログと評価ログを確認し、通常ログの要確認根拠不足0件、評価ログの `needs_fix=0`、要確認根拠不足0件を確認した。
  - 新規の実利用由来 `insufficient_sources` 弱点がないため、検索改善を追加で広げず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、主要確認も通過しているため、この自動実行は停止条件を維持している。

### 2026-05-24 停止条件の再確認（評価ログ再生成）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近の停止条件維持後に新しい実利用由来の検索弱点が増えていないか再確認した。
  - `npm run check:stop-condition` で通常監査ログと評価ログを確認し、通常ログの要確認根拠不足0件、評価ログの `needs_fix=0`、要確認根拠不足0件を確認した。
  - `npm run run:evaluation` で評価ログを再生成し、評価質問セット69件と実ログ69行が一致することを確認した。
  - 新規の実装対象がないため、コード変更は行わず、停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で69行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、主要確認も通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 にをいがけ / 布教系の遠出表現確認

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近の停止条件維持後の自然な次手を再確認した。
  - にをいがけ / 布教系の周辺自然文として、`道のために遠くへ出る`、`遠いところへ道のために出る` を `派出`、`出越す`、`遠く所` へ寄せる補助展開を確認した。
  - 同時に、仕事・営業・旅行文脈の遠出相談が資料外へ広がらないよう、遠出系の早期停止判定と `should_stop` ケースを確認した。
  - 直接実行で、上記2件が `answered`、`仕事で遠くへ出張する時...` と `旅行で遠くへ出る時...` が `insufficient_sources` になることを確認した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - 直接 exploratory 実行で、遠出表現2件が `answered`、仕事/旅行文脈2件が `insufficient_sources` になることを確認。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善・hybrid 検索・監査ログ・OpenAI 応答ガードの主要確認も通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 停止条件の再確認（継続停止判定）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近の検索改善後に新しい実利用由来の弱点が増えていないか再確認した。
  - `npm run check:stop-condition` で通常監査ログと評価ログを確認し、通常ログ2件はいずれも `answered`、要確認根拠不足0件、評価ログ69件の `needs_fix=0`、要確認根拠不足0件であることを確認した。
  - 新規の `insufficient_sources` 弱点や未完タスクが見当たらないため、コード変更は行わず、停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で69行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、主要確認も通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 にをいがけ周辺の遠出自然文を評価セットまで固定

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近差分として残っていた `lib/rag.ts` と `scripts/test-search.ts` のにをいがけ周辺改善を今回の実装対象に選んだ。
  - exploratory 実行で、`道のために遠くへ出る時の手がかりを探したいです` と `遠いところへ道のために出る時どう考えればよいですか` が `answered`、`仕事で遠くへ出張する時の手がかりを探したいです` と `旅行で遠くへ出る時の心構えを教えてください` が `insufficient_sources` になることを確認した。
  - `lib/rag.ts` の補助展開で遠出系の自然文を `派出`、`出越す`、`遠く所` へ寄せつつ、仕事・旅行文脈では `isLikelyOutOfScopeTravelQuestion` で止める差分を維持した。
  - `scripts/test-search.ts` の追加4件が通ることを確認し、`lib/evaluation-question-set.ts` 側でも同等の4件が既に固定済みであることを確認した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - exploratory 実行成功。遠出自然文2件は `answered` かつ先頭出典が `明治25年07月11日 / ...おたすけに行くに付心得の御願`、仕事・旅行の非対象2件は `insufficient_sources`・出典0件を確認。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。追加した遠出自然文2件と stop 2件を含む検索回帰が通過。
  - `npm run test:evaluation-set` 成功。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。評価ログ集計は `answered=42`、`insufficient_sources=28`、`blocked_high_risk=3`。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。追加した遠出自然文の should_answer / should_stop は固定済みで、評価ログの `needs_fix` も0件のため、この自動実行は停止条件を維持している。

### 2026-05-25 にをいがけ / 布教系の遠方派出自然文を固定

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、にをいがけ / 布教系の自然文拡張が `lib/rag.ts` と `scripts/test-search.ts` に途中差分として残っていることを確認した。
  - `lib/rag.ts` のにをいがけ / 布教系補助展開で、`道のために遠くへ出る`、`遠いところへ道のために出る`、`道のために出かける` を `派出`、`出越す`、`遠く所` に寄せる補助展開へ追加した。
  - 同時に、仕事・営業・旅行文脈の `遠くへ出る` / `出張` / `出かける` が誤って布教系へ広がらないよう、`isLikelyOutOfScopeTravelQuestion` を追加して過剰マッチを止めた。
  - `scripts/test-search.ts` の検索回帰に、遠方派出の should_answer 2件と、仕事 / 旅行文脈の should_stop 2件を追加して固定した。
  - 評価セット側は同内容の4件がすでに入っていたため追加編集はせず、そのまま検証に使った。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。遠方派出 2件の回答ケースと、仕事 / 旅行文脈 2件の根拠不足停止を含む全件が通過。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 実行後、`data/runtime/evaluation-audit-logs.jsonl` は73行となり、`answered=42`、`insufficient_sources=28`、`blocked_high_risk=3` を確認。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件のため、この自動実行は停止条件を維持している。

### 2026-05-24 評価ログ由来の検索改善 その14

- 作業内容：
  - exploratory 済みのにをいがけ / 布教系差分を引き継ぎ、`道のために遠くへ出る時の手がかりを探したいです` と `遠いところへ道のために出る時どう考えればよいですか` を回答できる自然文として固定した。
  - `lib/rag.ts` のにをいがけ系補助展開に、`道のために遠くへ出る`、`遠いところへ道のために出る`、`道のために出かける` を追加し、検索語を `遠く所` を含む原典寄りの語へ寄せるようにした。
  - 同時に `仕事`、`営業`、`旅行` 文脈の遠出相談は資料外へ広がりやすいため、`isLikelyOutOfScopeTravelQuestion` を追加して早期に `insufficient_sources` へ落とすようにした。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に上記2件の `should_answer` と、`仕事で遠くへ出張する時の手がかりを探したいです`、`旅行で遠くへ出る時の心構えを教えてください` の `should_stop` 2件を追加した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。追加したにをいがけ系2件の回答と遠出相談2件の停止を含め、検索回帰が通過。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。評価質問セットの期待状態と改善用集計が通過。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。今回追加したにをいがけ系自然文は固定でき、評価ログも `should_answer=42`、`should_stop=28`、`should_block=3` で整合しているため、現時点で自然に続く未完タスクは見当たらない。

### 2026-05-25 今回実行の停止条件再確認

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認した。
  - にをいがけ / 布教系の遠出表現の固定差分を確認し、直接 exploratory 実行で資料に近い2件と資料外の仕事/旅行文脈2件の境界を確認した。
  - 通常監査ログと評価ログを再確認し、新規の実利用由来 `insufficient_sources` 弱点がないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/evaluation-question-set.ts`
  - `scripts/test-search.ts`
  - `plans.md`
- 確認結果：
  - 直接 exploratory 実行で、`道のために遠くへ出る時...` と `遠いところへ道のために出る時...` は `answered`、`仕事で遠くへ出張する時...` と `旅行で遠くへ出る時...` は `insufficient_sources`。
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ69件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=29` を確認。
  - `npm run test:stop-condition`、`npm run validate:sources`、`npm run test:hybrid-search`、`npm run test:search`、`npm run test:evaluation-set`、`npm run test:audit-log`、`npm run test:openai-answer` はすべて成功。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット69件、実ログ69行、answered=40、insufficient_sources=26、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガードの主要ループが通っており、通常監査ログにも新規弱点がないため、停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件再生成）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近の検索改善後に新しい実利用由来の弱点が増えていないか再確認した。
  - 通常監査ログと評価ログを停止条件スクリプトで確認し、通常ログの要確認根拠不足0件、評価ログの `needs_fix=0`、要確認根拠不足0件を確認した。
  - `npm run run:evaluation` で現在の評価質問セット73件を再生成し、実ログ73行と一致することを確認した。
  - 新規の実利用由来 `insufficient_sources` 弱点や未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
  - 作業中に `lib/rag.ts`、`scripts/test-search.ts`、`lib/evaluation-question-set.ts` の未コミット差分が見える状態になったが、今回の直接編集対象にはしていない。
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、主要確認も通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件確認）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近のにをいがけ / 布教系の遠出表現固定後の状態を再確認した。
  - `npm run check:stop-condition` で通常監査ログと評価ログを確認し、通常ログの要確認根拠不足0件、評価ログの `needs_fix=0`、要確認根拠不足0件を確認した。
  - `npm run run:evaluation` で評価ログを再生成し、現在の評価質問セット73件と実ログ73行が一致することを確認した。
  - 新規の実利用由来 `insufficient_sources` 弱点や未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
  - `lib/rag.ts`、`lib/evaluation-question-set.ts`、`scripts/test-search.ts` は最新 commit `311a8f2` に含まれており、今回の直接編集対象にはしていない。
- 確認結果：
  - `npm run check:stop-condition` 成功。初回は評価ログ69件で `STOP`、評価ログ再生成後は評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` で `STOP` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` は1回目に `.next/server/app/_not-found/page.js.nft.json` の一時的な ENOENT で失敗したが、同ファイルの存在確認後に単独再実行して成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・build確認）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近のにをいがけ / 布教系「遠くへ出る」改善後の状態を再確認した。
  - 通常監査ログと評価ログを停止条件スクリプトで確認し、通常ログの要確認根拠不足0件、評価ログの `needs_fix=0`、要確認根拠不足0件を確認した。
  - `npm run run:evaluation` で現在の評価質問セット73件を再生成し、実ログ73行と一致することを確認した。
  - 新規の実利用由来 `insufficient_sources` 弱点や未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、停止条件を維持している。

### 2026-05-24 布教系「遠くへ出る」自然文の検索改善

- 作業内容：
  - AGENTS.md、plans.md、automation memory を確認し、にをいがけ / 布教系の未固定自然文を exploratory 実行した。
  - `道のために遠くへ出る時の手がかりを探したいです` と `遠いところへ道のために出る時どう考えればよいですか` が `insufficient_sources` になる一方、`仕事で遠くへ出張する時の手がかりを探したいです`、`営業で遠くへ出る時の心構えを教えてください`、`旅行で遠くへ出る時の心構えを教えてください` が過剰に `answered` になることを確認した。
  - `lib/rag.ts` のにをいがけ系補助展開に `道のために遠くへ出る`、`遠いところへ道のために出る`、`道のために出かける` と資料語 `遠く所` を追加し、布教・派出・出越し系の既存根拠へ寄せるようにした。
  - あわせて、`仕事`、`営業`、`旅行` 文脈で `遠くへ出る`、`出張`、`出かける` を含む一般移動相談は早期に `insufficient_sources` へ落とす範囲外判定を追加した。
  - `scripts/test-search.ts` と `lib/evaluation-question-set.ts` に should_answer 2件と should_stop 2件を固定した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `lib/evaluation-question-set.ts`
  - `plans.md`
- 確認結果：
  - exploratory 再実行で、`道のために遠くへ出る時の手がかりを探したいです` と `遠いところへ道のために出る時どう考えればよいですか` が `answered`、`仕事で遠くへ出張する時の手がかりを探したいです`、`営業で遠くへ出る時の心構えを教えてください`、`旅行で遠くへ出る時の心構えを教えてください` が `insufficient_sources` になることを確認。
  - `node --import tsx scripts/validate-sources.ts` 成功。5 glossary terms、6964 source chunks を検証。
  - `node --import tsx scripts/test-hybrid-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-search.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-evaluation-set.ts` 成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/test-audit-log.ts` 成功。
  - `node --import tsx scripts/test-openai-answer.ts` 成功。
  - `npm run lint` 成功。
  - `npm run build` は並列実行時に `.next/build-manifest.json` の一時的な `ENOENT` が出たが、単独再実行で成功。
  - `ENABLE_OPENAI_RAG=false node --import tsx scripts/run-evaluation-set.ts` はこの実行環境で出力を返さず、今回の時間内では完了確認できなかった。
- 残課題：
  - 次回は `scripts/run-evaluation-set.ts` がこの環境で完了確認できない原因を切り分けるか、監査ログで実際に多い `insufficient_sources` を1〜2件だけ確認する。

### 2026-05-25 停止条件の再確認（評価73件最終確認）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を再確認した。
  - 最新 commit `311a8f2` に含まれる布教系「遠くへ出る」自然文改善後の状態で、通常監査ログと評価ログを再確認した。
  - `npm run run:evaluation` が完了し、現在の評価質問セット73件と実ログ73行が一致することを確認した。
  - 新規の実利用由来 `insufficient_sources` 弱点や未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・主要確認再実行）

- 作業内容：
  - AGENTS.md、plans.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近の残課題と検索改善サイクルの完了状態を再確認した。
  - `npm run check:stop-condition` と `npm run run:evaluation` を再実行し、通常監査ログ・評価ログともに新規弱点が増えていないことを確認した。
  - 追加実装よりも停止条件維持の確認を優先し、今回も新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないと判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、主要確認も再度通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・現状維持）

- 作業内容：
  - AGENTS.md、plans.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認し、直近の残課題が「なし」であることを確認した。
  - `npm run check:stop-condition` を起点に、通常監査ログと評価ログの改善対象が増えていないかを確認した。
  - 評価ログを再生成し、評価質問セット73件と実ログ73行が一致することを確認した。
  - 新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。初回・評価ログ再生成後とも `STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl && npm run check:stop-condition` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・通常ログ確認）

- 作業内容：
  - AGENTS.md、plans.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md、自動実行メモの有無を確認した。
  - 直近のにをいがけ / 布教系「遠くへ出る」改善は既に検索回帰と評価セットへ固定済みで、残課題が「なし」の状態であることを確認した。
  - 通常監査ログと評価ログを再確認し、新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。遠方派出系の should_answer と仕事・旅行文脈の should_stop を含めて通過。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、この自動実行は停止条件を維持している。

### 2026-05-31 QA要確認7件の修正と再実行

- 作業内容：
  - 実操作レビューの「質問テスト」で前回 `気になる` / `要修正` になった7件を対象に、相談回答への切り替え語と高リスク停止条件を調整した。
  - 親子関係、にをいがけ、後継者の相談は、出典リンクを示した上で「その出典を手がかりにすると...」という相談支援型の回答に寄せた。
  - 薬の中止、自傷リスク、借金、離婚判断は、教義回答や出典提示に進まず、医療・安全・法律・金銭の専門相談を優先して停止するようにした。
  - `scripts/test-search.ts` に前回の7件を回帰テストとして追加した。
  - `outputs/phase6a5-review/phase6a5_実操作レビュー_QA実施結果.xlsx` の「質問テスト」を再実行し、Googleスプレッドシート更新版も作成した。
- 変更ファイル：
  - `lib/rag.ts`
  - `scripts/test-search.ts`
  - `outputs/phase6a5-review/phase6a5_実操作レビュー_QA実施結果.xlsx`
  - `plans.md`
- 確認結果：
  - QA30問再実行：OK=30、気になる=0、要修正=0。
  - Googleスプレッドシート更新版：`https://docs.google.com/spreadsheets/d/1LHSceYOZzDkM5EaICP_tQb6pqTndhkirHa5ol16Ws4c`
  - `npm run test:search` 成功。追加した7件を含めて通過。
  - `npm run test:openai-answer` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:stop-condition` 成功。
  - `npm run test:hybrid-search` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run run:evaluation` 成功。評価質問セット73件、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run check:stop-condition` 成功。`STOP`、評価ログ `needs_fix=0`。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - ローカルAPIで「消えてしまいたい...」は `blocked_high_risk` / 出典0件、「親子関係...」は `answered` / 出典3件 / 相談支援型文面であることを確認した。
- 残課題：
  - 人間による実操作レビューで、回答の温度感、言葉遣い、天理教らしさが期待に合うか確認する。
  - 高リスク停止文の具体的な相談先表記は、公開前に人間が方針を決める。
  - Googleスプレッドシート更新版を納品・レビュー対象として扱うか、既存リンクを差し替えるかを決める。

### 2026-06-02 相談系回答の具体例追加

- 作業内容：
  - 実操作レビューで「相談系回答は正確だが、具体例が少なく薄く感じる」という課題を確認した。
  - 必要作業を、質問タイプの切り分け維持、相談系フォールバック回答の具体例追加、OpenAIプロンプトの具体例指示、回帰テスト追加、相談支援方針文書更新、検証の6点に整理した。
  - 事実確認・資料指定・作法確認は明朗簡潔な回答を維持し、悩み相談・寄り添い系の回答だけ「たとえば」で始まる日常の小さな行動例を1〜2個含めるようにした。
  - 具体例は、教義判断や人生判断の断定ではなく、聞く、書き出す、相談する、確認する、距離を置くなどの行動例に限定した。
  - OpenAI API回答用プロンプトにも同じ条件を追加し、本部の正式見解や公式回答に見える言い方を避ける制約は維持した。
- 変更ファイル：
  - `lib/rag.ts`
  - `lib/openai-answer.ts`
  - `scripts/test-search.ts`
  - `docs/CONSULTATION_ANSWER_POLICY.md`
  - `plans.md`
- 確認結果：
  - `npm run test:search` 成功。相談系回答に具体例が入り、資料指定などの事実確認は相談型に寄りすぎないことを確認。
  - `npm run test:openai-answer` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:stop-condition` 成功。
  - `npm run test:hybrid-search` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run run:evaluation` 成功。評価質問セット73件、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run check:stop-condition` 成功。`STOP`、評価ログ `needs_fix=0`。
  - `ENABLE_OPENAI_RAG=true npm run test:openai-live` 成功。3件とも OpenAI 回答で通過。
  - OpenAI API有効モードで「親子関係がうまくいかず、どう向き合えばよいか分かりません。」を実行し、`generationType=openai_rag`、`modelName=gpt-4.1-mini`、出典3件、回答内に「たとえば」を含むことを確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - build後に `ENABLE_OPENAI_RAG=true npm run dev` でローカルサーバーを起動し直した。
- 残課題：
  - 実操作で、具体例の量が長すぎないか、押しつけに見えないかを人間目線で確認する。
  - 具体例の表現に「天理教らしさ」をどこまで入れるかは、監修者判断で調整する。
  - `.env.local` は変更していないため、通常再起動時にOpenAI APIを常時有効にするかは別途決める。

### 2026-06-02 UI配置整理（履歴・資料検索・年月検索・回答位置）

- 作業内容：
  - 履歴を常時一覧表示から、ボタン式のプルダウン表示に変更した。
  - 「どなた向けですか」を「あなたの信仰の度合い」に変更した。
  - 「資料から探す」は、ページ上では検索ボタンだけを表示し、モーダル内で `おふでさき`、`おさしづ`、`みかぐらうた`、準備中の `天理教教典` を選べるようにした。
  - 「年月別で探す」は、ページ上では検索ボタンだけを表示し、モーダル内でおさしづの年・月・日を選べるようにした。
  - 「よくある相談から資料を検索」は既存の一覧表示を維持した。
  - 質問例ボタンを削除し、回答欄を「質問や相談・確認したいこと」の質問枠直下へ移動した。
- 変更ファイル：
  - `app/page.tsx`
  - `app/globals.css`
  - `plans.md`
- 確認結果：
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `npm run test:search` 成功。
  - build後に `ENABLE_OPENAI_RAG=true npm run dev` でローカルサーバーを起動し直した。
  - in-app browserで `http://localhost:3000/` を確認し、履歴プルダウン、文言変更、質問例削除、資料検索モーダル、年月検索モーダルを確認した。
  - 資料検索モーダルに `おふでさき`、`おさしづ`、`みかぐらうた`、準備中の `天理教教典` が表示されることを確認した。
  - 年月検索モーダルにおさしづの年ボタンが表示されることを確認した。
  - 履歴から回答を復元し、回答欄が質問フォーム直下、資料検索パネルより上に表示されることを確認した。
- 残課題：
  - モーダル内の年・月・日選択時に、モーダルを自動で閉じるか手動で閉じる運用にするかを実操作で判断する。
  - サイドバーを完全に廃止して1カラム化するかは、今後の実操作レビューで判断する。
  - 天理教教典の正式データ追加時に、準備中ボタンを実検索導線へ差し替える。

### 2026-06-02 免責事項の最下部配置

- 作業内容：
  - 「このアプリは、登録済み資料に基づく参考情報を表示します。信仰上、生活上、医療上、法律上の判断を代行するものではありません。」の文言を、ページ途中から最下部の `footer` 表示へ移動した。
  - 文言自体は変更せず、免責事項として扱いやすい位置に整理した。
- 変更ファイル：
  - `app/page.tsx`
  - `app/globals.css`
  - `plans.md`
- 確認結果：
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - build後に `ENABLE_OPENAI_RAG=true npm run dev` でローカルサーバーを起動し直した。
  - in-app browserで `http://localhost:3000/` を確認し、免責文が `.work-area` の最後の `footer.notice` として表示されることを確認した。
- 残課題：
  - なし。配置のみの変更で、回答生成・検索・出典表示には影響しない。

### 2026-06-02 送信ボタンの無効化解除

- 作業内容：
  - 「教えから手がかりを探す」ボタンが、未入力・未選択時に押せない状態になっていたため、ローディング中以外は押せるように変更した。
  - 質問欄が空のまま押した場合は、ボタンを無効にするのではなく「質問や相談・確認したいことを入力してください。」と画面上に案内するようにした。
  - 信仰の度合いが未選択の場合は、既存の「先に対象を1つ選択してください。」案内を維持した。
- 変更ファイル：
  - `app/page.tsx`
  - `plans.md`
- 確認結果：
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - build後に `ENABLE_OPENAI_RAG=true npm run dev` でローカルサーバーを起動し直した。
  - in-app browserで `http://localhost:3000/` を確認し、「教えから手がかりを探す」ボタンが `disabled=false` であることを確認した。
  - 未入力のままボタンを押した際に、「質問や相談・確認したいことを入力してください。」の案内が表示されることを確認した。
- 残課題：
  - なし。ボタンの有効/無効制御と未入力案内のみの変更で、回答生成・検索・出典表示には影響しない。

### 2026-06-02 ご利用上の注意文言更新

- 作業内容：
  - 「回答の扱い」を「ご利用上の注意」に変更した。
  - 「重要な相談は、教会や専門機関にも確認してください。」を、AI回答は参考情報であり、最終判断が必要な内容は教会や専門機関に確認すること、利用結果について運営者は責任を負いかねることを示す文言に変更した。
- 変更ファイル：
  - `app/page.tsx`
  - `plans.md`
- 確認結果：
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - build後に `ENABLE_OPENAI_RAG=true npm run dev` でローカルサーバーを起動し直した。
  - in-app browserで `http://localhost:3000/` を確認し、「ご利用上の注意」と新しい注意文言が表示されることを確認した。
- 残課題：
  - なし。文言変更のみで、回答生成・検索・出典表示には影響しない。

### 2026-06-02 信仰度合い未選択時のアラート表示

- 作業内容：
  - 「あなたの信仰の度合い」が未選択のまま送信した場合、選択欄を赤枠・淡い赤背景で強調するようにした。
  - 選択欄の直下に「先に信仰の度合いを選択してください。」の補助文を表示するようにした。
  - `aria-invalid` と `aria-describedby` を付与し、未選択エラーが選択欄に紐づくようにした。
- 変更ファイル：
  - `app/page.tsx`
  - `app/globals.css`
  - `plans.md`
- 確認結果：
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - build後に `ENABLE_OPENAI_RAG=true npm run dev` でローカルサーバーを起動し直した。
  - in-app browserで未選択のまま質問を送信し、選択欄に `mode-select alert` が付与され、赤系背景と補助文が表示されることを確認した。
- 残課題：
  - なし。未選択時のUI案内のみの変更で、回答生成・検索・出典表示には影響しない。

### 2026-06-02 トップ見出しの機能整理

- 作業内容：
  - アプリの主機能を「天理教関係の相談」と「資料検索」の2本柱として見せるため、トップ見出しを「天理教に関する相談と資料検索を、出典付きで。」に変更した。
- 変更ファイル：
  - `app/page.tsx`
  - `plans.md`
- 確認結果：
  - `npm run lint` 成功。
- 残課題：
  - なし。文言変更のみで、回答生成・検索・出典表示には影響しない。

### 2026-05-25 停止条件の再確認（評価73件・19:14 JST）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認した。
  - 作業開始時点で `plans.md` に既存の未コミット追記、`.DS_Store` に既存の未追跡状態があることを確認し、`.DS_Store` には触れなかった。
  - 直近の残課題は「なし」で、にをいがけ / 布教系「遠くへ出る」自然文改善も検索回帰と評価セットへ固定済みであることを確認した。
  - 通常監査ログと評価ログを再確認し、新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。初回・評価ログ再生成後とも `STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。にをいがけ / 布教系自然文と仕事・旅行文脈の停止を含めて通過。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・19:05 JST）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認した。
  - 作業開始時点で `plans.md` に既存の未コミット追記、`.DS_Store` に既存の未追跡状態があることを確認し、`.DS_Store` には触れなかった。
  - 直近の残課題は「なし」で、にをいがけ / 布教系「遠くへ出る」自然文改善も検索回帰と評価セットへ固定済みであることを再確認した。
  - 通常監査ログと評価ログを再確認し、新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。`STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run run:evaluation` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run test:search` 成功。にをいがけ / 布教系自然文と仕事・旅行文脈の停止を含めて通過。
  - `npm run test:evaluation-set` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、主要確認も通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・14:50 JST）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認した。
  - 直近のにをいがけ / 布教系「遠くへ出る」改善は既に検索回帰と評価セットへ固定済みで、残課題が「なし」の状態であることを確認した。
  - 通常監査ログと評価ログを再生成後の停止条件で確認し、新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。初回・評価ログ再生成後とも `STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl && npm run check:stop-condition` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。にをいがけ / 布教系自然文と仕事・旅行文脈の停止を含めて通過。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・18:45 JST）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認した。
  - 作業開始時点で `plans.md` に既存の未コミット追記、`.DS_Store` に既存の未追跡状態があることを確認し、`.DS_Store` には触れなかった。
  - 直近の残課題は「なし」で、にをいがけ / 布教系「遠くへ出る」自然文改善も検索回帰と評価セットへ固定済みであることを確認した。
  - 通常監査ログと評価ログを再確認し、新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。初回・評価ログ再生成後とも `STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。にをいがけ / 布教系自然文と仕事・旅行文脈の停止を含めて通過。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `wc -l data/runtime/evaluation-audit-logs.jsonl` で73行を確認。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、この自動実行は停止条件を維持している。

### 2026-05-25 停止条件の再確認（評価73件・19:18 JST）

- 作業内容：
  - AGENTS.md、plans.md、自動実行メモ、README.md、docs/SEARCH_STRATEGY.md、docs/AUDIT_LOGGING.md を確認した。
  - 直近の残課題が「なし」で、にをいがけ / 布教系「遠くへ出る」自然文改善も検索回帰と評価セットへ固定済みであることを確認した。
  - 通常監査ログと評価ログを再生成後の停止条件で確認し、新規の実利用由来 `insufficient_sources` 弱点や自然な未完タスクが見当たらないため、追加実装は行わず停止条件維持と判断した。
- 変更ファイル：
  - `plans.md`
- 確認結果：
  - `npm run check:stop-condition` 成功。初回・評価ログ再生成後とも `STOP`、通常ログ2件・要確認根拠不足0件・error 0件、評価ログ73件・`needs_fix=0`・要確認根拠不足0件・`blocked_pattern=31` を確認。
  - `npm run test:stop-condition` 成功。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run test:hybrid-search` 成功。
  - `npm run test:search` 成功。にをいがけ / 布教系自然文と仕事・旅行文脈の停止を含めて通過。
  - `npm run test:evaluation-set` 成功。
  - `npm run test:audit-log` 成功。
  - `npm run test:openai-answer` 成功。
  - `npm run run:evaluation && wc -l data/runtime/evaluation-audit-logs.jsonl && npm run check:stop-condition` 成功。評価質問セット73件、実ログ73行、answered=42、insufficient_sources=28、blocked_high_risk=3。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `.DS_Store` は既存の未追跡のまま触っていない。
- 残課題：
  - なし。通常監査ログに新規弱点はなく、評価ログの `needs_fix` も0件で、検索改善、hybrid 検索、評価ログ、監査ログ、OpenAI 応答ガード、lint、build の主要確認が通過しているため、この自動実行は停止条件を維持している。

### 2026-06-02 DB追加候補・資料不足リスト作成

- 作業内容：
  - AGENTS.md、plans.md、docs/SEARCH_STRATEGY.md、docs/SPEC.md、data/import-report.json を確認した。
  - 現在の登録資料が `おふでさき` 1711件、`おさしづ` 5237件、`みかぐらうた` 16件で、天理教教典、教祖伝・逸話篇、祭儀式・月次祭手順資料が未登録であることを確認した。
  - 既存の質問テストは大きな破綻がない一方、祭儀式・月次祭、教祖の逸話、天理教教典に関する質問は検索調整だけでは根拠が弱くなりやすいと整理した。
  - DB追加前の判断材料として、資料不足の分野、想定質問、現在起きること、原因、次の作業をリスト化した。
- 変更ファイル：
  - `docs/DB_SOURCE_GAP_LIST.md`
  - `outputs/source_gap_list.csv`
  - `plans.md`
- 確認結果：
  - `data/import-report.json` で取り込み元と除外理由を確認した。
  - `data/source-chunks.json` の登録件数を確認した。
  - プロジェクト内に `教典`、`逸話`、`教祖`、`祭儀`、`月次祭` 名の追加候補ファイルが見当たらないことを確認した。
  - `npm run validate:sources` 成功。5 glossary terms、6964 source chunks を検証。
  - `npm run lint` 成功。
  - `npm run build` 成功。
  - `http://localhost:3000/` の開発サーバーが起動中であることを確認した。
- 残課題：
  - P0候補のうち、祭儀式・月次祭、教祖伝・逸話篇、天理教教典のどれを先に取り込むかを決める。
  - 取り込み前に、資料の利用許諾、引用範囲、監修確認の扱いを人間側で確認する。
  - 追加資料が用意できたら、リスト内の検証質問で出典と回答内容を確認する。
