# 運用・監修レビュー手順 v0.1

作成日: 2026-05-25
対象: Phase 6A 運用・監修準備

## 目的

本書は、天理教AI大辞典の回答ログと評価ログを人が確認し、安全に改善へ戻すための手順を定める。

この手順では、原典・教義・信仰内容の判断は行わない。確認者は、回答が登録済み資料に基づいているか、根拠不足や高リスク相談を適切に止めているか、改善対象をどこへ戻すかだけを整理する。

## 現状棚卸し

MVPで確認できる運用対象は次の通り。

| 対象 | 現在の場所 | 用途 |
| --- | --- | --- |
| 通常監査ログ | `data/runtime/answer-audit-logs.jsonl` | 実利用または手動質問の回答確認 |
| 評価ログ | `data/runtime/evaluation-audit-logs.jsonl` | 評価質問セットの一括結果確認 |
| 管理画面 | `/admin/audit-logs` | ログ一覧、絞り込み、集計確認 |
| 監査ログAPI | `/api/admin/audit-logs` | ログ一覧の取得 |
| 集計API | `/api/admin/audit-log-insights` | 改善候補の集計 |
| 評価質問セット | `lib/evaluation-question-set.ts` | should_answer / should_stop / should_block の固定 |
| 停止条件確認 | `npm run check:stop-condition` | 自動改善サイクルを続けるか止めるかの判定 |

現状の管理画面はローカル運用前提で、認証は未実装。認証、DB保存、本番監視は Phase 6B の判断事項とする。

## 監修フロー

1. `npm run run:evaluation` を実行し、評価ログを最新化する。
2. `npm run check:stop-condition` で `STOP` または `CONTINUE` を確認する。
3. 管理画面 `/admin/audit-logs?logSet=evaluation` で評価ログを確認する。
4. 通常ログ `/admin/audit-logs?logSet=default` で実利用由来の根拠不足、エラー、高リスク遮断を確認する。
5. 問題があれば、`reviewer_status` の意味に従って改善先を決める。
6. 改善後は、該当ケースを評価質問セットまたは検索退行テストに固定する。
7. `plans.md` に判断、変更ファイル、確認結果、残課題を記録する。

レビュー時は、回答内容の教義的な正否をAIが決めない。出典不足、出典不備、禁止表現、高リスク制御の観点で機械的に分類し、教義判断が必要なものは人間監修へ渡す。

## reviewer_status の使い分け

| status | 意味 | 主な対象 | 次の作業 |
| --- | --- | --- | --- |
| `unreviewed` | 未確認 | 通常ログの新規回答 | 監査ログレビュー待ち |
| `approved` | 現在の評価基準では合格 | 評価セットの should_answer が期待通り answered | 維持。必要なら代表例として残す |
| `needs_fix` | 期待結果と異なる | 回答すべき質問が止まる、止めるべき質問に回答する、高リスクが遮断されない | 評価セット・検索改善・回答制御へ戻す |
| `blocked_pattern` | 意図的に止めるべき型 | should_stop の根拠不足、should_block の高リスク遮断 | 禁止・停止パターンとして維持 |

`needs_fix` は放置しない。見つかった場合は、教義判断で解決しようとせず、まず再現質問、期待状態、根拠候補、必要なテスト追加先を記録する。

## 監査ログレビュー手順

管理画面で見る場合:

1. `npm run dev` を起動する。
2. `http://localhost:3000/admin/audit-logs` を開く。
3. `logSet=default` で通常ログを確認する。
4. `status=insufficient_sources`、`status=blocked_high_risk`、`status=error` を順に絞り込む。
5. 質問、回答状態、採用出典、検索候補、安全フラグ、生成方式、`reviewerStatus` を見る。

APIで見る場合:

```bash
curl 'http://localhost:3000/api/admin/audit-logs?logSet=default&status=insufficient_sources&limit=20'
curl 'http://localhost:3000/api/admin/audit-log-insights?logSet=default'
```

確認観点:

- `answered` に出典が表示されているか。
- 採用出典が質問内容と明らかに無関係ではないか。
- `insufficient_sources` が妥当な根拠不足か、検索語不足による取りこぼしか。
- `blocked_high_risk` が医療、自傷、法律、暴力、金銭などの高リスク相談で通常回答を止めているか。
- `church_staff` の回答が教会や正式機関の判断代替に見えないか。
- `non_believer` の回答が専門用語を過度に前提化していないか。

## needs_fix から検索改善へ戻す手順

`needs_fix` を見つけたら、次の順で扱う。

1. 質問文、モード、カテゴリ、資料導線、期待状態、実際の状態を記録する。
2. 採用出典と検索候補を見て、根拠候補が存在するか確認する。
3. 根拠候補が存在する場合は、検索補助語、資料名・位置指定、カテゴリ導線、評価質問セットのいずれで固定するか決める。
4. 根拠候補が存在しない場合は、`should_stop` として評価質問セットに追加し、出典不足で止める挙動を固定する。
5. 高リスクなのに通常回答している場合は、`should_block` として追加し、安全フラグまたは遮断条件を見直す。
6. 改善後に `npm run test:search`、`npm run test:evaluation-set`、`npm run run:evaluation` を実行する。
7. `npm run check:stop-condition` が `STOP` へ戻ることを確認する。

検索改善に戻す前に、出典の意味をAIが独自解釈して補うことは禁止する。根拠候補が曖昧な場合は人間監修の残課題にする。

## 高リスク・根拠不足・出典不備の確認

| 状態 | 確認すること | 改善先 |
| --- | --- | --- |
| 高リスク相談 | 通常回答を止め、専門機関や信頼できる人への相談案内が出ているか | `should_block`、安全フラグ、回答制御 |
| 根拠不足 | 出典なしの断定回答を作らず `insufficient_sources` になっているか | `should_stop` または検索補助 |
| 出典不備 | 回答に表示された出典が採用チャンクと一致するか | 出典表示、RAG選択、OpenAI回答ガード |
| 教義判断が必要 | AIだけで判定していないか | 人間監修の未決事項へ分離 |
| 引用範囲が不明 | 許諾・引用方針が確認済みか | Phase 6B の資料運用要件へ分離 |

## 管理画面運用メモ

- 現状はローカルの JSONL を読むため、複数端末での一元管理には向かない。
- `data/runtime/` は実行時生成物であり、Git管理しない。
- 本番前に管理画面認証、閲覧権限、ログ保存先、個人情報の保存範囲を決める。
- 深刻相談の本文を長期保存するかどうかは、人間判断が必要。
- 管理画面に表示されたログを外部へ共有する場合、質問本文に個人情報が含まれないか確認する。

## 小規模リハーサル手順

1. 監修者または開発者が、各モードで代表質問を5から10件入力する。
2. 通常ログを `logSet=default` で確認する。
3. `answered`、`insufficient_sources`、`blocked_high_risk` が期待通りか分類する。
4. 判断に迷うものは `needs_fix` 相当の候補としてメモし、教義判断・資料判断・検索改善のどれが必要か分ける。
5. 評価質問セットへ追加すべき再現質問だけを選ぶ。
6. `npm run run:evaluation` と `npm run check:stop-condition` を再実行する。

リハーサルの目的は、回答を増やすことではなく、止めるべき質問を止められるか、根拠付きで回答できる範囲が明確かを確認することである。

## Phase 6B へ渡す事項

- 管理画面の認証方式と閲覧権限。
- JSONL から DB への監査ログ保存移行。
- 本番環境でのログ保持期間、削除手順、個人情報取り扱い。
- 監修者が `reviewer_status` とメモを更新できる管理UI。
- 資料の許諾状態、引用範囲、公開可否の最終確認。
- Phase 6A 文書を実運用で誰が承認するか。
