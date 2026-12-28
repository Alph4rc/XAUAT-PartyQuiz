import type {
  KnowledgeCard,
  PracticeMode,
  Question,
  QuestionRecord,
  QuestionType,
  SectionId,
} from '../types'

export interface Filters {
  sections: SectionId[]
  types: QuestionType[]
}

export function filterQuestions(questions: Question[], filters: Filters): Question[] {
  const sectionSet = new Set(filters.sections)
  const typeSet = new Set(filters.types)
  return questions.filter((q) => sectionSet.has(q.section) && typeSet.has(q.type))
}

export function filterKnowledge(
  cards: KnowledgeCard[],
  sections: SectionId[],
  query: string,
): KnowledgeCard[] {
  const sectionSet = new Set(sections)
  const q = query.trim().toLowerCase()
  return cards.filter((card) => {
    if (!sectionSet.has(card.section)) return false
    if (!q) return true
    if (
      card.title.toLowerCase().includes(q) ||
      card.content.toLowerCase().includes(q) ||
      card.tags.some((tag) => tag.toLowerCase().includes(q))
    ) {
      return true
    }
    if (!card.lecture) return false
    return [card.lecture.number, card.lecture.topic, card.lecture.teacher, card.lecture.position, card.lecture.note]
      .some((value) => value.toLowerCase().includes(q))
  })
}

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function buildPool(
  questions: Question[],
  filters: Filters,
  mode: PracticeMode,
  records: Record<string, QuestionRecord>,
  randomOrder: boolean,
  rng: () => number = Math.random,
): Question[] {
  let pool = filterQuestions(questions, filters)
  if (mode === 'unseen') pool = pool.filter((q) => !records[q.id]?.seen)
  if (mode === 'wrong') pool = pool.filter((q) => records[q.id]?.wrong)
  if (mode === 'favorite') pool = pool.filter((q) => records[q.id]?.favorite)
  return randomOrder ? shuffle(pool, rng) : pool
}

export interface StatsRow {
  key: string
  label: string
  seen: number
  correct: number
  wrong: number
  total: number
}

export function accuracy(seen: number, correct: number): number {
  return seen === 0 ? 0 : Math.round((correct / seen) * 100)
}

export function statsBySection(
  questions: Question[],
  sections: { id: string; name: string }[],
  records: Record<string, QuestionRecord>,
): StatsRow[] {
  return sections.map((section) => {
    const list = questions.filter((q) => q.section === section.id)
    const seenList = list.filter((q) => records[q.id]?.seen)
    return {
      key: section.id,
      label: section.name,
      total: list.length,
      seen: seenList.length,
      correct: seenList.filter((q) => records[q.id]?.firstCorrect).length,
      wrong: list.filter((q) => records[q.id]?.wrong).length,
    }
  })
}

export function statsByType(
  questions: Question[],
  types: QuestionType[],
  labels: Record<QuestionType, string>,
  records: Record<string, QuestionRecord>,
): StatsRow[] {
  return types.map((type) => {
    const list = questions.filter((q) => q.type === type)
    const seenList = list.filter((q) => records[q.id]?.seen)
    return {
      key: type,
      label: labels[type],
      total: list.length,
      seen: seenList.length,
      correct: seenList.filter((q) => records[q.id]?.firstCorrect).length,
      wrong: list.filter((q) => records[q.id]?.wrong).length,
    }
  })
}
