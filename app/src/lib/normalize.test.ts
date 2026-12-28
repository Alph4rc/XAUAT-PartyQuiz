import { describe, expect, it } from 'vitest'
import { checkChoice, checkFill, matchedKeyPoints, normalizeText } from './normalize'
import type { MultipleQuestion, SingleQuestion } from '../types'

describe('normalizeText', () => {
  it('ignores spaces and punctuation', () => {
    expect(normalizeText(' 第五次反“围剿” ')).toBe(normalizeText('第五次反围剿'))
    expect(normalizeText('14 周岁')).toBe(normalizeText('14周岁'))
    expect(normalizeText('ＡＢＣ')).toBe('abc')
  })
})

describe('checkFill', () => {
  const blanks = [['14', '十四'], ['28', '二十八']]
  it('accepts any allowed answer per blank', () => {
    expect(checkFill(blanks, ['14', '28'])).toBe(true)
    expect(checkFill(blanks, ['十四', '二十八'])).toBe(true)
    expect(checkFill(blanks, [' 14 ', '28。'])).toBe(true)
  })
  it('rejects empty, wrong or missing blanks', () => {
    expect(checkFill(blanks, ['', '28'])).toBe(false)
    expect(checkFill(blanks, ['14'])).toBe(false)
    expect(checkFill(blanks, ['15', '28'])).toBe(false)
  })
})

describe('checkChoice', () => {
  const single: SingleQuestion = {
    id: 's', section: 'party-constitution', type: 'single', stem: '', explanation: '',
    source: 'class', difficulty: 1, options: [{ key: 'A', text: 'a' }, { key: 'B', text: 'b' }], answer: ['A'],
  }
  const multi: MultipleQuestion = { ...single, id: 'm', type: 'multiple', answer: ['A', 'C'] }
  it('checks single choice', () => {
    expect(checkChoice(single, ['A'])).toBe(true)
    expect(checkChoice(single, ['B'])).toBe(false)
  })
  it('requires exact set for multiple choice', () => {
    expect(checkChoice(multi, ['C', 'A'])).toBe(true)
    expect(checkChoice(multi, ['A'])).toBe(false)
    expect(checkChoice(multi, ['A', 'B', 'C'])).toBe(false)
  })
})

describe('matchedKeyPoints', () => {
  it('highlights key points found in the answer', () => {
    expect(matchedKeyPoints(['遵义会议', '生死攸关的转折点', '三大作风'], '遵义会议是党的历史上一个生死攸关的转折点')).toEqual([
      '遵义会议',
      '生死攸关的转折点',
    ])
  })
})
