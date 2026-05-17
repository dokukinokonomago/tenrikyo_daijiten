import type { DateGuide } from "./types";

export const dateGuides: DateGuide[] = Array.from({ length: 21 }, (_, index) => {
  const year = 20 + index;
  const label = `明治${year}年`;

  return {
    id: `osashizu-meiji-${year}`,
    label,
    description: "おさしづ年別",
    prompt: `${label}のおさしづから、時期に近い手がかりを探したいです`,
    sourceName: "おさしづ",
    locationTerm: label,
    searchTerms: [label, "おさしづ", "事情"],
    recommendedMode: "church_staff"
  };
});

const dateGuideMap = new Map(dateGuides.map((guide) => [guide.id, guide]));

export function getDateGuideById(id?: string) {
  if (!id) {
    return null;
  }

  return dateGuideMap.get(id) ?? null;
}

export function buildDatePrompt(year: string, month?: string, day?: string) {
  const location = `${year}${month ?? ""}${day ?? ""}`;
  return `${location}のおさしづから、時期に近い手がかりを探したいです`;
}
