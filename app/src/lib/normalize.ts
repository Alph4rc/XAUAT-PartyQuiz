import type { MultipleQuestion, SingleQuestion } from '../types'

const PUNCT = /[\s　，。、；：！？“”‘’（）《》〈〉【】「」『』,.!?;:'"()[\]{}<>_\-—－…·]/g

/** Normalize a user-typed answer or accepted answer. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(PUNCT, '')
}

/** Check each fill blank against its accepted-answer list. */
export function checkFill(blanks: string[][], values: string[]): boolean {
  if (values.length !== blanks.length) return false
  return blanks.every((accepted, i) => {
    const typed = normalizeText(values[i] ?? '')
    if (!typed) return false
    return accepted.some((a) => normalizeText(a) === typed)
  })
}

/** Check a single/multiple choice question by option-key set equality. */
export function checkChoice(
  question: SingleQuestion | MultipleQuestion,
  selected: string[],
): boolean {
  const expected = [...question.answer].sort()
  const got = [...selected].sort()
  return expected.length === got.length && expected.every((key, i) => key === got[i])
}

/** Return key points that appear in the user's short answer. */
export function matchedKeyPoints(keyPoints: string[], answer: string): string[] {
  const normalized = normalizeText(answer)
  if (!normalized) return []
  return keyPoints.filter((point) => {
    const needle = normalizeText(point)
    return needle.length > 0 && normalized.includes(needle)
  })
}
