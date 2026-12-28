import { describe, expect, it } from 'vitest'
import { defaultStore, loadStore, parseStore, saveStore, STORAGE_KEY, type MinimalStorage } from './storage'
import type { QuestionType, SectionId } from '../types'

const sections: SectionId[] = ['party-constitution', 'party-history']
const types: QuestionType[] = ['fill', 'single']

describe('parseStore', () => {
  it('falls back on empty or broken data', () => {
    expect(parseStore(null, sections, types).selectedSections).toEqual(sections)
    expect(parseStore('{not json', sections, types).version).toBe(1)
    expect(parseStore('{"version":99}', sections, types).selectedSections).toEqual(sections)
  })
  it('filters unknown sections and types', () => {
    const data = parseStore(
      JSON.stringify({ version: 1, selectedSections: ['party-constitution', 'nope'], selectedTypes: ['fill', 'unknown'] }),
      sections,
      types,
    )
    expect(data.selectedSections).toEqual(['party-constitution'])
    expect(data.selectedTypes).toEqual(['fill'])
  })
  it('keeps valid records and drafts', () => {
    const data = parseStore(
      JSON.stringify({
        version: 1,
        records: { q1: { seen: true, firstCorrect: false, wrong: true, favorite: true }, bad: 'x' },
        drafts: { q2: '草稿', bad: 1 },
        settings: { randomOrder: false },
      }),
      sections,
      types,
    )
    expect(data.records.q1).toEqual({ seen: true, firstCorrect: false, wrong: true, favorite: true })
    expect(data.records.bad).toBeUndefined()
    expect(data.drafts).toEqual({ q2: '草稿' })
    expect(data.settings).toEqual({ shuffleOptions: true, randomOrder: false })
  })
})

describe('load/save with a storage', () => {
  it('round-trips through a minimal storage and survives throwing storage', () => {
    let value: string | null = null
    const storage: MinimalStorage = {
      getItem: (key) => (key === STORAGE_KEY ? value : null),
      setItem: (_key, next) => { value = next },
    }
    const data = defaultStore(sections, types)
    data.records.q1 = { seen: true, firstCorrect: true, wrong: false, favorite: false }
    expect(saveStore(storage, data)).toBe(true)
    expect(loadStore(storage, sections, types).records.q1.seen).toBe(true)

    const broken: MinimalStorage = {
      getItem: () => { throw new Error('denied') },
      setItem: () => { throw new Error('denied') },
    }
    expect(loadStore(broken, sections, types).version).toBe(1)
    expect(saveStore(broken, data)).toBe(false)
  })
})
