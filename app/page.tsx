"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Church,
  FileText,
  Globe2,
  HandHeart,
  History,
  HomeIcon,
  HeartPulse,
  Loader2,
  ScrollText,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  UsersRound
} from "lucide-react";
import { concernCategories, getConcernCategoryById } from "@/lib/concern-categories";
import { buildDatePrompt, dateGuides, getDateGuideById } from "@/lib/date-guides";
import { getSourceGuideById, sourceGuides } from "@/lib/source-guides";
import type { AskResponse, AudienceMode } from "@/lib/types";

type SelectedMode = AudienceMode | "";

type HistoryItem = {
  id: string;
  question: string;
  mode: AudienceMode;
  concernCategoryId?: string;
  sourceGuideId?: string;
  dateGuideId?: string;
  locationFilterTerms?: string[];
  response: AskResponse;
  createdAt: string;
};

const examples = ["人間関係で悩んでいます", "にをいがけとは何ですか", "おぢばとは何ですか", "病気になって不安です"];

const concernCategoryIcons: Record<string, typeof HomeIcon> = {
  family: HomeIcon,
  "couple-parent-child": UsersRound,
  "physical-condition": HeartPulse,
  "church-matters": Church,
  "services-rituals": CalendarDays,
  nioigake: HandHeart,
  successor: Sprout,
  "disaster-world": Globe2
};

const sourceGuideIcons: Record<string, typeof FileText> = {
  ofudesaki: ScrollText,
  osashizu: FileText,
  mikagurauta: Sparkles
};

function modeLabel(mode: AudienceMode) {
  if (mode === "believer") {
    return "信仰のある方";
  }
  if (mode === "church_staff") {
    return "教会関係者の方";
  }
  return "初めての方";
}

function UmebachiMark() {
  const petals = [
    { cx: 24, cy: 9 },
    { cx: 38.27, cy: 19.36 },
    { cx: 32.82, cy: 36.64 },
    { cx: 15.18, cy: 36.64 },
    { cx: 9.73, cy: 19.36 }
  ];

  return (
    <svg className="umebachi-mark" viewBox="0 0 48 48" role="img" aria-label="梅鉢紋">
      <rect width="48" height="48" rx="8" />
      <g>
        {petals.map((petal) => (
          <circle key={`${petal.cx}-${petal.cy}`} cx={petal.cx} cy={petal.cy} r="7.25" />
        ))}
        <circle cx="24" cy="24" r="7.6" />
        <circle className="umebachi-cut" cx="24" cy="24" r="3.1" />
      </g>
    </svg>
  );
}

export default function Home() {
  const [mode, setMode] = useState<SelectedMode>("");
  const [question, setQuestion] = useState("");
  const [selectedConcernCategoryId, setSelectedConcernCategoryId] = useState<string>("");
  const [selectedSourceGuideId, setSelectedSourceGuideId] = useState<string>("");
  const [selectedDateGuideId, setSelectedDateGuideId] = useState<string>("");
  const [selectedDateMonth, setSelectedDateMonth] = useState<string>("");
  const [selectedDateDay, setSelectedDateDay] = useState<string>("");
  const [dateMonths, setDateMonths] = useState<string[]>([]);
  const [dateDays, setDateDays] = useState<string[]>([]);
  const [answer, setAnswer] = useState<AskResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const stored = window.localStorage.getItem("tenrikyo-ai-history");
    if (stored) {
      setHistory(JSON.parse(stored) as HistoryItem[]);
    }
  }, []);

  const selectedModeDescription = useMemo(() => {
    if (!mode) {
      return "質問に合う対象を1つ選んでください。選んだ対象に合わせて、言葉づかいと回答の詳しさを調整します。";
    }

    if (mode === "believer") {
      return "教義用語を残しながら、悩みに寄り添う形で出典付きの手がかりを返します。";
    }

    if (mode === "church_staff") {
      return "教会での確認や準備に使いやすいよう、出典と要点を落ち着いた表現で整理します。";
    }

    return "専門用語を日常語へ寄せ、勧誘感のない入口として説明します。";
  }, [mode]);

  const selectedConcernCategory = useMemo(
    () => getConcernCategoryById(selectedConcernCategoryId) ?? null,
    [selectedConcernCategoryId]
  );

  async function submitQuestion(
    nextQuestion = question,
    nextConcernCategoryId = selectedConcernCategoryId,
    nextSourceGuideId = selectedSourceGuideId,
    nextDateGuideId = selectedDateGuideId,
    nextLocationFilterTerms: string[] = []
  ) {
    const trimmed = nextQuestion.trim();
    if (!trimmed) {
      return;
    }
    if (!mode) {
      setQuestion(trimmed);
      setAnswer(null);
      setError("先に対象を1つ選択してください。");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: trimmed,
          mode,
          concernCategoryId: nextConcernCategoryId || undefined,
          sourceGuideId: nextSourceGuideId || undefined,
          dateGuideId: nextDateGuideId || undefined,
          locationFilterTerms: nextLocationFilterTerms.length > 0 ? nextLocationFilterTerms : undefined
        })
      });

      if (!response.ok) {
        throw new Error("回答を取得できませんでした。");
      }

      const data = (await response.json()) as AskResponse;
      setAnswer(data);

      const item: HistoryItem = {
        id: crypto.randomUUID(),
        question: trimmed,
        mode,
        concernCategoryId: nextConcernCategoryId || undefined,
        sourceGuideId: nextSourceGuideId || undefined,
        dateGuideId: nextDateGuideId || undefined,
        locationFilterTerms: nextLocationFilterTerms.length > 0 ? nextLocationFilterTerms : undefined,
        response: data,
        createdAt: new Date().toISOString()
      };
      const nextHistory = [item, ...history].slice(0, 8);
      setHistory(nextHistory);
      window.localStorage.setItem("tenrikyo-ai-history", JSON.stringify(nextHistory));
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました。");
    } finally {
      setIsLoading(false);
    }
  }

  function handleHistorySelect(item: HistoryItem) {
    setMode(item.mode);
    setQuestion(item.question);
    setSelectedConcernCategoryId(item.concernCategoryId ?? "");
    setSelectedSourceGuideId(item.sourceGuideId ?? "");
    setSelectedDateGuideId(item.dateGuideId ?? "");
    setSelectedDateMonth("");
    setSelectedDateDay("");
    setAnswer(item.response);
    setError("");
  }

  function handleConcernSelect(concernCategoryId: string) {
    const category = getConcernCategoryById(concernCategoryId);
    if (!category) {
      return;
    }

    setSelectedConcernCategoryId(category.id);
    setSelectedSourceGuideId("");
    setSelectedDateGuideId("");
    setSelectedDateMonth("");
    setSelectedDateDay("");
    setDateMonths([]);
    setDateDays([]);
    setQuestion(category.prompt);
    void submitQuestion(category.prompt, category.id, "", "");
  }

  function handleSourceGuideSelect(sourceGuideId: string) {
    const guide = getSourceGuideById(sourceGuideId);
    if (!guide) {
      return;
    }

    setSelectedSourceGuideId(guide.id);
    setSelectedConcernCategoryId("");
    setSelectedDateGuideId("");
    setSelectedDateMonth("");
    setSelectedDateDay("");
    setDateMonths([]);
    setDateDays([]);
    setQuestion(guide.prompt);
    void submitQuestion(guide.prompt, "", guide.id, "");
  }

  async function loadMonths(year: string) {
    const response = await fetch(`/api/date-guides?year=${encodeURIComponent(year)}`);
    const data = (await response.json()) as { months: string[]; days: string[] };
    setDateMonths(data.months);
    setDateDays([]);
  }

  async function loadDays(year: string, month: string) {
    const response = await fetch(`/api/date-guides?year=${encodeURIComponent(year)}&month=${encodeURIComponent(month)}`);
    const data = (await response.json()) as { months: string[]; days: string[] };
    setDateDays(data.days);
  }

  function handleDateGuideSelect(dateGuideId: string) {
    const guide = getDateGuideById(dateGuideId);
    if (!guide) {
      return;
    }

    setSelectedDateGuideId(guide.id);
    setSelectedDateMonth("");
    setSelectedDateDay("");
    setSelectedConcernCategoryId("");
    setSelectedSourceGuideId("");
    setQuestion(guide.prompt);
    void loadMonths(guide.label);
    void submitQuestion(guide.prompt, "", "", guide.id, [guide.locationTerm]);
  }

  function handleDateMonthSelect(month: string) {
    const guide = getDateGuideById(selectedDateGuideId);
    if (!guide) {
      return;
    }

    const prompt = buildDatePrompt(guide.label, month);
    const locationTerm = `${guide.label}${month}`;
    setSelectedDateMonth(month);
    setSelectedDateDay("");
    setQuestion(prompt);
    void loadDays(guide.label, month);
    void submitQuestion(prompt, "", "", guide.id, [locationTerm]);
  }

  function handleDateDaySelect(day: string) {
    const guide = getDateGuideById(selectedDateGuideId);
    if (!guide || !selectedDateMonth) {
      return;
    }

    const prompt = buildDatePrompt(guide.label, selectedDateMonth, day);
    const locationTerm = `${guide.label}${selectedDateMonth}${day}`;
    setSelectedDateDay(day);
    setQuestion(prompt);
    void submitQuestion(prompt, "", "", guide.id, [locationTerm]);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="履歴と概要">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <UmebachiMark />
          </div>
          <div>
            <h1>天理教AI大辞典</h1>
            <p>資料に基づく検索・相談支援MVP</p>
          </div>
        </div>

        <p className="section-label">履歴</p>
        <p className="sidebar-note">この端末のブラウザ内に一時保存します。</p>
        <div className="history-list">
          {history.length === 0 ? (
            <p className="history-empty">まだ質問履歴はありません。</p>
          ) : (
            history.map((item) => (
              <button key={item.id} className="history-item" type="button" onClick={() => handleHistorySelect(item)}>
                {item.question}
                <span>{modeLabel(item.mode)}</span>
              </button>
            ))
          )}
        </div>
      </aside>

      <section className="main">
        <div className="work-area">
          <div className="intro">
            <p className="section-label">MVP Prototype</p>
            <h2>天理教の教えの視点から、さまざまな相談や質問にお答えします。</h2>
            <p>
              この画面は提供DOCXから取り込んだ原典データで動くMVPです。本番公開前には、利用許諾・引用範囲・監修確認を行います。
            </p>
          </div>

          <div className="mode-select-row">
            <label className="section-label" htmlFor="audience-mode">
              どなた向けですか
            </label>
            <select
              id="audience-mode"
              className="mode-select"
              value={mode}
              onChange={(event) => {
                setMode(event.target.value as SelectedMode);
                setError("");
              }}
            >
              <option value="">近いものを１つ選択</option>
              <option value="non_believer">初めての方</option>
              <option value="believer">信仰のある方</option>
              <option value="church_staff">教会関係者の方</option>
            </select>
          </div>
          <p className="sidebar-note">{selectedModeDescription}</p>

          <form
            className="question-panel"
            onSubmit={(event) => {
              event.preventDefault();
              void submitQuestion();
            }}
          >
            <label className="section-label" htmlFor="question">
              聞いてみたいこと
            </label>
            <textarea
              id="question"
              value={question}
              onChange={(event) => {
                setQuestion(event.target.value);
                if (selectedConcernCategoryId) {
                  setSelectedConcernCategoryId("");
                }
                if (selectedSourceGuideId) {
                  setSelectedSourceGuideId("");
                }
                if (selectedDateGuideId) {
                  setSelectedDateGuideId("");
                }
                if (selectedDateMonth) {
                  setSelectedDateMonth("");
                  setDateMonths([]);
                }
                if (selectedDateDay) {
                  setSelectedDateDay("");
                  setDateDays([]);
                }
              }}
              placeholder="例: 人間関係で悩んでいます"
            />
            {selectedConcernCategory?.riskTags.includes("medical") ? (
              <p className="inline-caution">
                身上カテゴリは資料検索の入口です。病気や治療の判断はこのアプリだけで行わず、必要に応じて医療機関へ相談してください。
              </p>
            ) : null}
            <div className="form-actions">
              <span className="status-badge">
                <ShieldCheck size={16} />
                出典付き回答を優先
              </span>
              <button className="primary-button" type="submit" disabled={isLoading || !question.trim() || !mode}>
                {isLoading ? <Loader2 size={18} className="spin" /> : <Search size={18} />}
                教えから探す
              </button>
            </div>
            <div className="examples" aria-label="質問例">
              {examples.map((example) => (
                <button
                  className="example-button"
                  key={example}
                    type="button"
                    onClick={() => {
                      setSelectedConcernCategoryId("");
                      setSelectedSourceGuideId("");
                      setSelectedDateGuideId("");
                      setSelectedDateMonth("");
                      setSelectedDateDay("");
                      setDateMonths([]);
                      setDateDays([]);
                      setQuestion(example);
                      void submitQuestion(example, "", "", "");
                    }}
                >
                  {example}
                </button>
              ))}
            </div>
          </form>

          <section className="concern-panel" aria-labelledby="source-guide-title">
            <div className="panel-heading-row">
              <div>
                <p className="section-label">資料から探す</p>
                <h3 id="source-guide-title">原典ごとの入口から、近い資料を絞り込めます。</h3>
              </div>
              <span className="status-badge">資料別</span>
            </div>
            <div className="concern-grid">
              {sourceGuides.map((guide) => {
                const Icon = sourceGuideIcons[guide.id];
                return (
                  <button key={guide.id} className="concern-card" type="button" onClick={() => handleSourceGuideSelect(guide.id)}>
                    <span className="concern-icon" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <span className="concern-copy">
                      <strong>{guide.label}</strong>
                      <span>{guide.description}</span>
                    </span>
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </section>

          <section className="concern-panel" aria-labelledby="date-guide-title">
            <div className="panel-heading-row">
              <div>
                <p className="section-label">年月別で探す</p>
                <h3 id="date-guide-title">おさしづを年ごとの入口からたどれます。</h3>
              </div>
              <span className="status-badge">年別</span>
            </div>
            <div className="date-guide-grid">
              {dateGuides.map((guide) => (
                <button
                  key={guide.id}
                  className={`date-guide-button ${selectedDateGuideId === guide.id ? "active" : ""}`}
                  type="button"
                  onClick={() => handleDateGuideSelect(guide.id)}
                >
                  <CalendarDays size={16} />
                  <span>{guide.label}</span>
                </button>
              ))}
            </div>
            {selectedDateGuideId && dateMonths.length > 0 ? (
              <div className="date-drilldown">
                <p className="section-label">月を選ぶ</p>
                <div className="date-guide-grid compact">
                  {dateMonths.map((month) => (
                    <button
                      key={month}
                      className={`date-guide-button ${selectedDateMonth === month ? "active" : ""}`}
                      type="button"
                      onClick={() => handleDateMonthSelect(month)}
                    >
                      <span>{month}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {selectedDateMonth && dateDays.length > 0 ? (
              <div className="date-drilldown">
                <p className="section-label">日を選ぶ</p>
                <div className="date-guide-grid compact">
                  {dateDays.map((day) => (
                    <button
                      key={day}
                      className={`date-guide-button ${selectedDateDay === day ? "active" : ""}`}
                      type="button"
                      onClick={() => handleDateDaySelect(day)}
                    >
                      <span>{day}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <section className="concern-panel" aria-labelledby="concern-title">
            <div className="panel-heading-row">
              <div>
                <p className="section-label">事情別で探す</p>
                <h3 id="concern-title">言葉にしにくい相談を、近い入口から探せます。</h3>
              </div>
              <span className="status-badge">一覧から検索</span>
            </div>
            <div className="concern-grid">
              {concernCategories.map((category) => {
                const Icon = concernCategoryIcons[category.id];
                return (
                  <button
                    key={category.id}
                    className="concern-card"
                    type="button"
                    onClick={() => handleConcernSelect(category.id)}
                  >
                    <span className="concern-icon" aria-hidden="true">
                      <Icon size={22} />
                    </span>
                    <span className="concern-copy">
                      <strong>{category.label}</strong>
                      <span>{category.description}</span>
                    </span>
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </section>

          <div className="notice">
            このアプリは、登録済み資料に基づく参考情報を表示します。信仰上、生活上、医療上、法律上の判断を代行するものではありません。
          </div>

          <section className="responsibility-panel" aria-labelledby="responsibility-title">
            <h3 id="responsibility-title" className="panel-title">
              <ShieldCheck size={20} />
              回答の扱い
            </h3>
            <ul className="responsibility-list">
              <li>
                <FileText size={18} />
                <span>出典が確認できない内容は、断定回答を作りません。</span>
              </li>
              <li>
                <AlertTriangle size={18} />
                <span>信仰上、医療上、法律上の判断は代行しません。</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>重要な相談は、教会や専門機関にも確認してください。</span>
              </li>
            </ul>
          </section>

          {error ? (
            <section className="safety-panel danger" aria-live="polite">
              <h3 className="panel-title">
                <AlertTriangle size={20} />
                エラー
              </h3>
              <p>{error}</p>
            </section>
          ) : null}

          {answer ? <AnswerResult answer={answer} /> : null}
        </div>
      </section>
    </main>
  );
}

function AnswerResult({ answer }: { answer: AskResponse }) {
  const isBlocked = answer.status === "blocked_high_risk";
  const isInsufficient = answer.status === "insufficient_sources";

  return (
    <section className="answer-section" aria-live="polite">
      <div className={`answer-status ${isBlocked ? "danger" : isInsufficient ? "warning" : ""}`}>
        {isBlocked ? <AlertTriangle size={20} /> : isInsufficient ? <FileText size={20} /> : <ShieldCheck size={20} />}
        <div>
          <strong>{isBlocked ? "安全確認を優先" : isInsufficient ? "根拠不足" : "出典付き回答"}</strong>
          <p>
            {isBlocked
              ? "通常の教義回答は行わず、まず安全確保を案内します。"
              : isInsufficient
                ? "登録済み資料の中で十分な根拠を確認できませんでした。"
                : "登録済み資料から近い箇所を探し、出典と一緒に表示しています。"}
          </p>
        </div>
      </div>

      {answer.safetyFlags.length > 0 ? (
        <div className={`safety-panel ${isBlocked ? "danger" : ""}`}>
          <h3 className="panel-title">
            <AlertTriangle size={20} />
            注意が必要な相談
          </h3>
          <p>
            {isBlocked
              ? "安全の確保を優先するため、通常の教義回答は行いません。"
              : "医療・法律・安全に関わる可能性があります。AIだけで判断しないでください。"}
          </p>
        </div>
      ) : null}

      <div className="answer-panel">
        <h3 className="panel-title">
          {isInsufficient ? <AlertTriangle size={20} /> : <Sparkles size={20} />}
          回答
        </h3>
        <p className="answer-text">{answer.answer}</p>
      </div>

      <div className="citation-panel">
        <h3 className="panel-title">
          {answer.citations.length > 0 ? <CheckCircle2 size={20} /> : <FileText size={20} />}
          出典
        </h3>
        {answer.citations.length === 0 ? (
          <p className="citation-meta">十分な根拠がないため、出典付き回答を生成していません。</p>
        ) : (
          <ul className="citation-list">
            {answer.citations.map((citation, index) => (
              <li key={citation.chunkId}>
                <details className="citation-item" open={index === 0}>
                  <summary>
                    <span className="citation-source">{citation.sourceName}</span>
                    <span className="citation-meta">
                      {citation.locationLabel} / {citation.edition} / {citation.usage}
                    </span>
                  </summary>
                  <div className="citation-body">
                    <p className="citation-body-label">本文・要約</p>
                    <p>{citation.excerpt}</p>
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>

      {answer.relatedTerms.length > 0 ? (
        <div className="terms-panel">
          <h3 className="panel-title">
            <History size={20} />
            関連用語
          </h3>
          <ul className="terms-list">
            {answer.relatedTerms.map((term) => (
              <li key={term.canonical}>
                <strong>{term.canonical}</strong>
                <p className="term-description">{term.description}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
