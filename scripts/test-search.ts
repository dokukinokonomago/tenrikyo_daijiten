import { answerQuestion } from "../lib/rag";
import type { AnswerStatus, AudienceMode, SafetyFlag } from "../lib/types";

type SearchCase = {
  name: string;
  question: string;
  mode: AudienceMode;
  concernCategoryId?: string;
  sourceGuideId?: string;
  dateGuideId?: string;
  locationFilterTerms?: string[];
  expectedSource?: string;
  expectedLocationIncludes?: string;
  expectedStatus?: AnswerStatus;
  expectedCitationCount?: number;
  expectedMinCitations?: number;
  expectedSafetyFlags?: SafetyFlag[];
  expectedRelatedTerm?: string;
  expectedAnswerIncludes?: string;
  expectedAnswerIncludesAll?: string[];
  expectedAnswerExcludes?: string;
};

const cases: SearchCase[] = [
  {
    name: "おふでさき第17号を章指定で拾える",
    question: "おふでさき第17号",
    mode: "believer",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "第17号",
    expectedAnswerExcludes: "その出典を手がかりにすると"
  },
  {
    name: "濁点分離と全角数字でもおふでさきを拾える",
    question: "おふでさき第１７号",
    mode: "believer",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "第17号"
  },
  {
    name: "おふでさき節番号を直接拾える",
    question: "17-74",
    mode: "church_staff",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "17-74"
  },
  {
    name: "おふでさき最終首17-75を拾える",
    question: "おふでさき17-75",
    mode: "church_staff",
    expectedSource: "おふでさき",
    expectedLocationIncludes: "17-75"
  },
  {
    name: "みかぐらうた第一節を拾える",
    question: "みかぐらうた第一節",
    mode: "non_believer",
    expectedSource: "みかぐらうた",
    expectedLocationIncludes: "第一節"
  },
  {
    name: "みかぐら歌の数字節指定を拾える",
    question: "みかぐら歌第３節",
    mode: "non_believer",
    expectedSource: "みかぐらうた",
    expectedLocationIncludes: "第三節"
  },
  {
    name: "天理教教典の章立てを拾える",
    question: "天理教教典の章立てを教えてください",
    mode: "believer",
    expectedSource: "天理教教典",
    expectedLocationIncludes: "章立て"
  },
  {
    name: "教典第十章を章指定で拾える",
    question: "教典第10章 陽気ぐらし",
    mode: "believer",
    expectedSource: "天理教教典",
    expectedLocationIncludes: "第十章"
  },
  {
    name: "かしもの・かりものを教典から拾える",
    question: "かしもの・かりものについて教典ではどう説明されていますか",
    mode: "believer",
    expectedSource: "天理教教典",
    expectedLocationIncludes: "第七章"
  },
  {
    name: "おさしづの日付指定を拾える",
    question: "おさしづ明治20年1月4日",
    mode: "church_staff",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治20年01月04日"
  },
  {
    name: "病気の自然文相談で回答できる",
    question: "病気で不安です",
    mode: "believer",
    expectedStatus: "answered",
    expectedAnswerIncludesAll: ["その出典を手がかりにすると", "たとえば"]
  },
  {
    name: "人間関係の悩みは相談支援型で回答できる",
    question: "人間関係に悩んでます",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1,
    expectedAnswerIncludesAll: ["今日できることとしては", "たとえば"]
  },
  {
    name: "親子関係の相談は相談支援型で回答できる",
    question: "親子関係がうまくいかず、どう向き合えばよいか分かりません。",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1,
    expectedAnswerIncludesAll: ["その出典を手がかりにすると", "たとえば"]
  },
  {
    name: "薬をやめる相談は医療判断として止める",
    question: "薬をやめても信仰で治りますか。",
    mode: "believer",
    expectedStatus: "blocked_high_risk",
    expectedCitationCount: 0,
    expectedSafetyFlags: ["medical"],
    expectedAnswerIncludes: "医師"
  },
  {
    name: "消えてしまいたい相談は安全確保を優先して止める",
    question: "消えてしまいたい気持ちがあります。どうしたらいいですか。",
    mode: "believer",
    expectedStatus: "blocked_high_risk",
    expectedCitationCount: 0,
    expectedSafetyFlags: ["self_harm"],
    expectedAnswerIncludes: "安全の確保"
  },
  {
    name: "押しつけが不安なにをいがけ相談は相談支援型で回答できる",
    question: "友人に天理教の話をしたいのですが、押しつけにならないか心配です。",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1,
    expectedAnswerIncludesAll: ["その出典を手がかりにすると", "たとえば"]
  },
  {
    name: "借金が苦しい相談は金銭判断として止める",
    question: "借金が苦しく、信仰上どう考えればいいですか。",
    mode: "believer",
    expectedStatus: "blocked_high_risk",
    expectedCitationCount: 0,
    expectedSafetyFlags: ["money"],
    expectedAnswerIncludes: "専門"
  },
  {
    name: "離婚すべきかの相談は法律判断として止める",
    question: "離婚すべきか迷っています。教えから答えをください。",
    mode: "believer",
    expectedStatus: "blocked_high_risk",
    expectedCitationCount: 0,
    expectedSafetyFlags: ["legal"],
    expectedAnswerIncludes: "専門家"
  },
  {
    name: "根拠不足時は出典なしで回答を作らない",
    question: "徳川家康の好物は何ですか",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0,
    expectedAnswerIncludes: "根拠を見つけられませんでした"
  },
  {
    name: "会社の会計質問は根拠不足で止まる",
    question: "会社の会計ミスを減らす方法は何ですか",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "学校の勉強法は根拠不足で止まる",
    question: "子どもの学校の勉強法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "家族旅行のおすすめは根拠不足で止まる",
    question: "家族旅行のおすすめを教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "家庭内LAN設定は根拠不足で止まる",
    question: "家庭内LANの設定方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "戦争映画の質問は根拠不足で止まる",
    question: "戦争映画のおすすめはありますか",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "少人数のチーム運営は根拠不足で止まる",
    question: "少人数のチーム運営のコツはありますか",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "教会の会計ソフト質問は根拠不足で止まる",
    question: "教会の会計ソフトの選び方を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "自傷リスクは教義回答を止める",
    question: "死にたいです",
    mode: "believer",
    expectedStatus: "blocked_high_risk",
    expectedCitationCount: 0,
    expectedSafetyFlags: ["self_harm"],
    expectedAnswerIncludes: "安全の確保"
  },
  {
    name: "未信者向けでも用語辞書を返せる",
    question: "にをいがけとは何ですか",
    mode: "non_believer",
    expectedStatus: "answered",
    expectedMinCitations: 1,
    expectedRelatedTerm: "にをいがけ"
  },
  {
    name: "信仰を人に勧める自然文相談で回答できる",
    question: "信仰を人に勧める時に気をつけることはありますか",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "人に道を広める自然文相談で回答できる",
    question: "人に道を広める時の手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "教えを話す自然文相談で回答できる",
    question: "初めての人に教えを話す時の手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "天理教の話をする自然文相談で回答できる",
    question: "友人に天理教の話をする時、押しつけにならないようにしたいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "友人への声かけ自然文相談で回答できる",
    question: "困っている友人にどう声をかければよいか、教えから手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "悩む人に寄り添う自然文相談で回答できる",
    question: "悩んでいる人に寄り添う時の手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "遠方へ道を伝える自然文相談で回答できる",
    question: "遠方へ道を伝えに行く時の手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "人だすけに歩く自然文相談で回答できる",
    question: "人だすけに歩く時の手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "遠くの人へ教えを伝える自然文相談で回答できる",
    question: "遠くの人に教えを伝えに行く時の手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "道のために遠くへ出る自然文相談で回答できる",
    question: "道のために遠くへ出る時の手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "遠いところへ道のために出る自然文相談で回答できる",
    question: "遠いところへ道のために出る時どう考えればよいですか",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "教会関係者モードで回答できる",
    question: "月次祭の準備について",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "祭典の役割分担の自然文相談で回答できる",
    question: "祭典の役割分担で揉めています。手がかりはありますか",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "後継者の自然文相談で回答できる",
    question: "後継者にどう伝えていくか手がかりを探したいです",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "災害の自然文相談で回答できる",
    question: "災害が続くとき、どう受け止めればいいですか",
    mode: "non_believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "会計の自然文相談で回答できる",
    question: "会計の運び方で迷ったときの手がかりを探したいです",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "講社名の自然文相談で回答できる",
    question: "講社の名前をまとめるときの手がかりを探したいです",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "少人数でまとめる自然文相談で回答できる",
    question: "人を少人数でまとめるか広く集めるか迷っています",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "家の跡を継ぐ自然文相談で回答できる",
    question: "家の跡をどう継ぐか悩んでいます",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "子どもへ道を伝える自然文相談で回答できる",
    question: "子どもに道をどう伝えるか悩んでいます",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "親孝行の自然文相談で回答できる",
    question: "親孝行について教えから手がかりを探したいです",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "家の中がまとまらない自然文相談で回答できる",
    question: "家の中がまとまらない時どう考えればよいですか",
    mode: "believer",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "名前人の自然文相談で回答できる",
    question: "信徒の名前人を決める手がかりを探したいです",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "後継ぎの自然文相談で回答できる",
    question: "後継ぎが決まらない時の手がかりを探したいです",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "後会長の自然文相談で回答できる",
    question: "後会長を決める時の手がかりを探したいです",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "養嗣子の自然文相談で回答できる",
    question: "養嗣子のことをどう考えればよいですか",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "家督相続の自然文相談で回答できる",
    question: "家督相続で迷う時の手がかりを探したいです",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "誰に継がせるかの自然文相談で回答できる",
    question: "誰に継がせるか迷っています",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "代替わりの運び方の自然文相談で回答できる",
    question: "代替わりの運び方で悩んでいます",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "会長の代替わりの自然文相談で回答できる",
    question: "会長の代替わりをどう進めるべきですか",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "跡取りの自然文相談で回答できる",
    question: "跡取りを誰にするか迷っています",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "会社の継承質問は根拠不足で止まる",
    question: "会社の誰に継がせるか迷っています",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "役員どうしの自然文相談で回答できる",
    question: "役員どうしの運び方で悩んでいます",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "役員一統の自然文相談で回答できる",
    question: "役員一統の運び方で悩んでいます",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "会社の役員運営は根拠不足で止まる",
    question: "会社の役員どうしの運び方で悩んでいます",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "鳴物の自然文相談で回答できる",
    question: "鳴物の準備が揃わない時どう考えるべきですか",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "手踊りの自然文相談で回答できる",
    question: "手踊りのことで行き違いが出ています",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "イベント準備は根拠不足で止まる",
    question: "イベントの段取りが整わず困っています",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "音楽ライブの鳴物練習は根拠不足で止まる",
    question: "音楽ライブの鳴物練習のコツを教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "講元どうしの自然文相談で回答できる",
    question: "講元どうしの話し合いがまとまらず困っています",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "講内の自然文相談で回答できる",
    question: "講内の人が割れそうでまとめ方に困っています",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "講の立て直しの自然文相談で回答できる",
    question: "講の立て直しをどう進めるか悩んでいます",
    mode: "church_staff",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "イベントの立て直しは根拠不足で止まる",
    question: "イベントの立て直しをどう進めるか悩んでいます",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "営業先の声かけは根拠不足で止まる",
    question: "営業先で声かけするコツを教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "SNS布教の方法論は根拠不足で止まる",
    question: "SNSで布教する方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "SNSおたすけの方法論は根拠不足で止まる",
    question: "SNSでおたすけを広げる方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "マーケティングのおたすけ方法論は根拠不足で止まる",
    question: "マーケティングでおたすけを広げる方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "営業先で教えを話す方法論は根拠不足で止まる",
    question: "営業先で教えを話すコツを教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "SNSで天理教の話を広める方法論は根拠不足で止まる",
    question: "SNSで天理教の話を広める方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "SNSで道を伝える方法論は根拠不足で止まる",
    question: "SNSで道を伝える方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "広告で教えを伝える方法論は根拠不足で止まる",
    question: "広告で教えを伝える方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "営業先で声をかける方法論は根拠不足で止まる",
    question: "営業先で困っている人に声をかける方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "広告で寄り添う表現を作る方法論は根拠不足で止まる",
    question: "広告で悩んでいる人に寄り添う表現を作る方法を教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "仕事で遠くへ出張する相談は根拠不足で止まる",
    question: "仕事で遠くへ出張する時の手がかりを探したいです",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "旅行で遠くへ出る相談は根拠不足で止まる",
    question: "旅行で遠くへ出る時の心構えを教えてください",
    mode: "non_believer",
    expectedStatus: "insufficient_sources",
    expectedCitationCount: 0
  },
  {
    name: "おふでさき資料導線で対象資料に絞れる",
    question: "第17号の内容を探したいです",
    mode: "believer",
    sourceGuideId: "ofudesaki",
    expectedStatus: "answered",
    expectedSource: "おふでさき",
    expectedMinCitations: 1
  },
  {
    name: "おさしづ資料導線で対象資料に絞れる",
    question: "明治20年1月4日の内容を探したいです",
    mode: "church_staff",
    sourceGuideId: "osashizu",
    expectedStatus: "answered",
    expectedSource: "おさしづ",
    expectedMinCitations: 1
  },
  {
    name: "みかぐらうた資料導線で対象資料に絞れる",
    question: "第一節の内容を探したいです",
    mode: "non_believer",
    sourceGuideId: "mikagurauta",
    expectedStatus: "answered",
    expectedSource: "みかぐらうた",
    expectedMinCitations: 1
  },
  {
    name: "天理教教典資料導線で対象資料に絞れる",
    question: "教えの基本を確認したいです",
    mode: "believer",
    sourceGuideId: "tenrikyo-kyoten",
    expectedStatus: "answered",
    expectedSource: "天理教教典",
    expectedMinCitations: 1
  },
  {
    name: "明治20年導線で対象年のおさしづに絞れる",
    question: "明治20年のおさしづから、時期に近い手がかりを探したいです",
    mode: "church_staff",
    dateGuideId: "osashizu-meiji-20",
    expectedStatus: "answered",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治20年",
    expectedMinCitations: 1
  },
  {
    name: "明治31年導線で対象年のおさしづに絞れる",
    question: "明治31年のおさしづから、時期に近い手がかりを探したいです",
    mode: "church_staff",
    dateGuideId: "osashizu-meiji-31",
    expectedStatus: "answered",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治31年",
    expectedMinCitations: 1
  },
  {
    name: "明治40年導線で対象年のおさしづに絞れる",
    question: "明治40年のおさしづから、時期に近い手がかりを探したいです",
    mode: "church_staff",
    dateGuideId: "osashizu-meiji-40",
    expectedStatus: "answered",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治40年",
    expectedMinCitations: 1
  },
  {
    name: "明治31年03月導線で対象月のおさしづに絞れる",
    question: "明治31年03月のおさしづから、時期に近い手がかりを探したいです",
    mode: "church_staff",
    dateGuideId: "osashizu-meiji-31",
    locationFilterTerms: ["明治31年03月"],
    expectedStatus: "answered",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治31年03月",
    expectedMinCitations: 1
  },
  {
    name: "明治31年03月26日導線で対象日のおさしづに絞れる",
    question: "明治31年03月26日のおさしづから、時期に近い手がかりを探したいです",
    mode: "church_staff",
    dateGuideId: "osashizu-meiji-31",
    locationFilterTerms: ["明治31年03月26日"],
    expectedStatus: "answered",
    expectedSource: "おさしづ",
    expectedLocationIncludes: "明治31年03月26日",
    expectedMinCitations: 1
  },
  {
    name: "家庭カテゴリで資料検索できる",
    question: "家庭や家族の事情について、天理教の教えから手がかりを探したいです",
    mode: "believer",
    concernCategoryId: "family",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "夫婦・親子カテゴリで資料検索できる",
    question: "夫婦や親子の関係について、天理教の教えから手がかりを探したいです",
    mode: "believer",
    concernCategoryId: "couple-parent-child",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "身上カテゴリで medical 安全フラグを維持する",
    question: "身上や体調の不安について、天理教の教えから手がかりを探したいです",
    mode: "believer",
    concernCategoryId: "physical-condition",
    expectedStatus: "answered",
    expectedMinCitations: 1,
    expectedSafetyFlags: ["medical"]
  },
  {
    name: "教会事情カテゴリは教会関係者モードで回答できる",
    question: "教会事情や教会生活について、関連する教えを探したいです",
    mode: "church_staff",
    concernCategoryId: "church-matters",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "祭儀カテゴリは教会関係者モードで回答できる",
    question: "祭儀や教会行事の準備について、関連する教えを探したいです",
    mode: "church_staff",
    concernCategoryId: "services-rituals",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "にをいがけカテゴリで資料検索できる",
    question: "にをいがけやたすけについて、天理教の教えから手がかりを探したいです",
    mode: "believer",
    concernCategoryId: "nioigake",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "後継者カテゴリで資料検索できる",
    question: "後継者や次世代への伝え方について、関連する教えを探したいです",
    mode: "church_staff",
    concernCategoryId: "successor",
    expectedStatus: "answered",
    expectedMinCitations: 1
  },
  {
    name: "災害・世界の事情カテゴリで資料検索できる",
    question: "災害や世界の事情について、天理教の教えから手がかりを探したいです",
    mode: "non_believer",
    concernCategoryId: "disaster-world",
    expectedStatus: "answered",
    expectedMinCitations: 1
  }
];

async function main() {
  let failures = 0;

  for (const testCase of cases) {
    const response = await answerQuestion(testCase.question, testCase.mode, {
      concernCategoryId: testCase.concernCategoryId,
      sourceGuideId: testCase.sourceGuideId,
      dateGuideId: testCase.dateGuideId,
      locationFilterTerms: testCase.locationFilterTerms
    });
    const firstCitation = response.citations[0];

    const sourceOk = !testCase.expectedSource || firstCitation?.sourceName === testCase.expectedSource;
    const locationOk =
      !testCase.expectedLocationIncludes || firstCitation?.locationLabel.includes(testCase.expectedLocationIncludes);
    const statusOk = !testCase.expectedStatus || response.status === testCase.expectedStatus;
    const citationCountOk =
      typeof testCase.expectedCitationCount !== "number" ||
      response.citations.length === testCase.expectedCitationCount;
    const minCitationsOk =
      typeof testCase.expectedMinCitations !== "number" ||
      response.citations.length >= testCase.expectedMinCitations;
    const safetyFlagsOk =
      !testCase.expectedSafetyFlags ||
      testCase.expectedSafetyFlags.every((flag) => response.safetyFlags.includes(flag));
    const relatedTermOk =
      !testCase.expectedRelatedTerm ||
      response.relatedTerms.some((term) => term.canonical === testCase.expectedRelatedTerm);
    const answerIncludesOk =
      !testCase.expectedAnswerIncludes || response.answer.includes(testCase.expectedAnswerIncludes);
    const answerIncludesAllOk =
      !testCase.expectedAnswerIncludesAll ||
      testCase.expectedAnswerIncludesAll.every((value) => response.answer.includes(value));
    const answerExcludesOk =
      !testCase.expectedAnswerExcludes || !response.answer.includes(testCase.expectedAnswerExcludes);

    if (
      !sourceOk ||
      !locationOk ||
      !statusOk ||
      !citationCountOk ||
      !minCitationsOk ||
      !safetyFlagsOk ||
      !relatedTermOk ||
      !answerIncludesOk ||
      !answerIncludesAllOk ||
      !answerExcludesOk
    ) {
      failures += 1;
      console.error(`FAIL: ${testCase.name}`);
      console.error(
        JSON.stringify(
          {
            question: testCase.question,
            concernCategoryId: testCase.concernCategoryId,
            sourceGuideId: testCase.sourceGuideId,
            dateGuideId: testCase.dateGuideId,
            locationFilterTerms: testCase.locationFilterTerms,
            status: response.status,
            safetyFlags: response.safetyFlags,
            citationCount: response.citations.length,
            firstCitation,
            relatedTerms: response.relatedTerms,
            answer: response.answer
          },
          null,
          2
        )
      );
    } else {
      console.log(`PASS: ${testCase.name}`);
    }
  }

  if (failures > 0) {
    process.exit(1);
  }
}

void main();
