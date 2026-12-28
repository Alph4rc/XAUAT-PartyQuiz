import type { QuestionRecord, QuestionType, SectionId, StoreData } from '../types'

export const STORAGE_KEY = 'xauat-partyquiz-v1'

export interface MinimalStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export function defaultStore(sections: SectionId[], types: QuestionType[]): StoreData {
  return {
    version: 1,
    selectedSections: [...sections],
    selectedTypes: [...types],
    records: {},
    drafts: {},
    settings: { shuffleOptions: true, randomOrder: true },
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Parse a stored JSON value defensively; fall back to defaults on anything unexpected. */
export function parseStore(
  raw: string | null,
  sections: SectionId[],
  types: QuestionType[],
): StoreData {
  const base = defaultStore(sections, types)
  if (!raw) return base
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return base
  }
  if (!isRecord(parsed) || parsed.version !== 1) return base
  const sectionSet = new Set(sections)
  const typeSet = new Set(types)
  if (Array.isArray(parsed.selectedSections)) {
    const kept = parsed.selectedSections.filter(
      (s): s is SectionId => typeof s === 'string' && sectionSet.has(s as SectionId),
    )
    base.selectedSections = kept
  }
  if (Array.isArray(parsed.selectedTypes)) {
    const kept = parsed.selectedTypes.filter(
      (t): t is QuestionType => typeof t === 'string' && typeSet.has(t as QuestionType),
    )
    base.selectedTypes = kept
  }
  if (isRecord(parsed.records)) {
    const records: Record<string, QuestionRecord> = {}
    for (const [id, value] of Object.entries(parsed.records)) {
      if (!isRecord(value)) continue
      records[id] = {
        seen: value.seen === true,
        firstCorrect: typeof value.firstCorrect === 'boolean' ? value.firstCorrect : undefined,
        wrong: value.wrong === true,
        favorite: value.favorite === true,
      }
    }
    base.records = records
  }
  if (isRecord(parsed.drafts)) {
    const drafts: Record<string, string> = {}
    for (const [id, value] of Object.entries(parsed.drafts)) {
      if (typeof value === 'string') drafts[id] = value
    }
    base.drafts = drafts
  }
  if (isRecord(parsed.settings)) {
    base.settings = {
      shuffleOptions: parsed.settings.shuffleOptions !== false,
      randomOrder: parsed.settings.randomOrder !== false,
    }
  }
  return base
}

export function loadStore(
  storage: MinimalStorage,
  sections: SectionId[],
  types: QuestionType[],
): StoreData {
  try {
    return parseStore(storage.getItem(STORAGE_KEY), sections, types)
  } catch {
    return defaultStore(sections, types)
  }
}

export function saveStore(storage: MinimalStorage, data: StoreData): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
