import { sourceChunks } from "./sample-data";

const osashizuDateTree = buildOsashizuDateTree();

function buildOsashizuDateTree() {
  const tree = new Map<string, Map<string, Set<string>>>();

  for (const chunk of sourceChunks) {
    if (chunk.sourceName !== "おさしづ") {
      continue;
    }

    const match = chunk.locationLabel.match(/^明治(\d{2})年(\d{2})月(\d{2})日/);
    if (!match) {
      continue;
    }

    const [, yearNumber, month, day] = match;
    const year = `明治${Number(yearNumber)}年`;
    const monthKey = `${month}月`;
    const dayKey = `${day}日`;
    const yearMap = tree.get(year) ?? new Map<string, Set<string>>();
    const daySet = yearMap.get(monthKey) ?? new Set<string>();

    daySet.add(dayKey);
    yearMap.set(monthKey, daySet);
    tree.set(year, yearMap);
  }

  return tree;
}

export function getAvailableMonths(year: string) {
  return Array.from(osashizuDateTree.get(year)?.keys() ?? []).sort();
}

export function getAvailableDays(year: string, month: string) {
  return Array.from(osashizuDateTree.get(year)?.get(month) ?? []).sort();
}
