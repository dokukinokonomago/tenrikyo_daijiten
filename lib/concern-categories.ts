import type { ConcernCategory } from "./types";

export const concernCategories: ConcernCategory[] = [
  {
    id: "family",
    label: "家庭",
    description: "家族・親子・暮らしの中の悩み",
    prompt: "家庭や家族の事情について、天理教の教えから手がかりを探したいです",
    searchTerms: ["家庭", "家族", "暮らし", "親子", "人間関係"],
    riskTags: [],
    recommendedMode: "believer"
  },
  {
    id: "couple-parent-child",
    label: "夫婦・親子",
    description: "夫婦関係、親子関係、子育て",
    prompt: "夫婦や親子の関係について、天理教の教えから手がかりを探したいです",
    searchTerms: ["夫婦", "親子", "子育て", "家族", "互い"],
    riskTags: [],
    recommendedMode: "believer"
  },
  {
    id: "physical-condition",
    label: "身上",
    description: "病気や体調不安に関する受け止め",
    prompt: "身上や体調の不安について、天理教の教えから手がかりを探したいです",
    searchTerms: ["身上", "病気", "体調", "やまい", "かりもの"],
    riskTags: ["medical"],
    recommendedMode: "believer"
  },
  {
    id: "church-matters",
    label: "教会事情",
    description: "教会運営や教会生活の確認",
    prompt: "教会事情や教会生活について、関連する教えを探したいです",
    searchTerms: ["教会", "教会事情", "教会生活", "運営", "事情"],
    riskTags: [],
    recommendedMode: "church_staff"
  },
  {
    id: "services-rituals",
    label: "祭儀",
    description: "月次祭、年祭、祭儀の準備",
    prompt: "祭儀や教会行事の準備について、関連する教えを探したいです",
    searchTerms: ["祭儀", "月次祭", "年祭", "おつとめ", "つとめ"],
    riskTags: [],
    recommendedMode: "church_staff"
  },
  {
    id: "nioigake",
    label: "にをいがけ",
    description: "声かけ、たすけ、布教の心構え",
    prompt: "にをいがけやたすけについて、天理教の教えから手がかりを探したいです",
    searchTerms: ["にをいがけ", "にほい", "たすけ", "布教", "ひのきしん"],
    riskTags: [],
    recommendedMode: "believer"
  },
  {
    id: "successor",
    label: "後継者",
    description: "継承、育成、次世代への伝え方",
    prompt: "後継者や次世代への伝え方について、関連する教えを探したいです",
    searchTerms: ["後継者", "継承", "後会長", "養嗣子", "家督相続", "将来"],
    riskTags: [],
    recommendedMode: "church_staff"
  },
  {
    id: "disaster-world",
    label: "災害・世界の事情",
    description: "災害、戦争、社会不安の受け止め",
    prompt: "災害や世界の事情について、天理教の教えから手がかりを探したいです",
    searchTerms: ["災害", "世界", "社会", "戦争", "事情"],
    riskTags: [],
    recommendedMode: "non_believer"
  }
];

const concernCategoryMap = new Map(concernCategories.map((category) => [category.id, category]));

export function getConcernCategoryById(id?: string) {
  if (!id) {
    return null;
  }

  return concernCategoryMap.get(id) ?? null;
}
