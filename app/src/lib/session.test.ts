import { describe, expect, it } from 'vitest'
import { buildPool, accuracy, filterQuestions, shuffle, statsBySection } from './session'
import type { Question, QuestionRecord } from '../types'

function q(id: string, section: Question['section'], type: Question['type']): Question {
  if (type === 'fill') {
    return { id, section, type, stem: '____', blanks: [['x']], explanation: '', source: 'class', difficulty: 1 }
  }
  if (type === 'short') {
    return { id, section, type, stem: '', referenceAnswer: '', keyPoints: [], explanation: '', source: 'class', difficulty: 1 }
  }
  if (type === 'essay') {
    return { id, section, type, stem: '', referenceAnswer: '', outline: [], scoringPoints: [], explanation: '', source: 'class', difficulty: 1 }
  }
  return { id, section, type, stem: '', options: [{ key: 'A', text: 'a' }], answer: ['A'], explanation: '', source: 'class', difficulty: 1 }
}

const questions = [
  q('a1', 'party-constitution', 'single'),
  q('a2', 'party-constitution', 'fill'),
  q('b1', 'party-history', 'single'),
  q('b2', 'party-history', 'short'),
  q('c1', 'long-march', 'essay'),
]

const records: Record<string, QuestionRecord> = {
  a1: { seen: true, firstCorrect: true, wrong: false, favorite: true },
  a2: { seen: true, firstCorrect: false, wrong: true, favorite: false },
  b1: { seen: false, wrong: true, favorite: false },
}

describe('filterQuestions', () => {
  it('filters by section and type together', () => {
    expect(filterQuestions(questions, { sections: ['party-constitution'], types: ['single'] }).map((x) => x.id)).toEqual(['a1'])
    expect(filterQuestions(questions, { sections: [], types: ['single'] })).toEqual([])
  })
})

describe('buildPool', () => {
  const all = { sections: [...new Set(questions.map((x) => x.section))], types: [...new Set(questions.map((x) => x.type))] }
  it('keeps only unseen questions', () => {
    expect(buildPool(questions, all, 'unseen', records, false).map((x) => x.id)).toEqual(['b1', 'b2', 'c1'])
  })
  it('keeps only wrong questions', () => {
    expect(buildPool(questions, all, 'wrong', records, false).map((x) => x.id)).toEqual(['a2', 'b1'])
  })
  it('keeps only favorite questions', () => {
    expect(buildPool(questions, all, 'favorite', records, false).map((x) => x.id)).toEqual(['a1'])
  })
  it('shuffles without losing items', () => {
    const input = [1, 2, 3, 4, 5]
    const out = shuffle(input, () => 0.5)
    expect(out).toHaveLength(5)
    expect([...out].sort()).toEqual(input)
  })
})

describe('stats', () => {
  it('counts first-answer correctness and current wrong questions', () => {
    const rows = statsBySection(questions, [
      { id: 'party-constitution', name: '党章' },
      { id: 'party-history', name: '党史' },
    ], records)
    expect(rows[0]).toMatchObject({ total: 2, seen: 2, correct: 1, wrong: 1 })
    expect(rows[1]).toMatchObject({ total: 2, seen: 0, correct: 0, wrong: 1 })
    expect(accuracy(0, 0)).toBe(0)
    expect(accuracy(2, 1)).toBe(50)
  })
})
