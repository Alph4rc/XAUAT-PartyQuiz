import { useState } from 'react'
import type { Question, QuestionRecord, QuestionType, Section, SectionId } from '../types'
import { ALL_TYPES, TYPE_LABELS } from '../types'

interface Props {
  sections: Section[]
  selectedSections: SectionId[]
  onSectionsChange: (next: SectionId[]) => void
  selectedTypes: QuestionType[]
  onTypesChange: (next: QuestionType[]) => void
  questions: Question[]
  records: Record<string, QuestionRecord>
}

export function SectionFilter({
  sections,
  selectedSections,
  onSectionsChange,
  selectedTypes,
  onTypesChange,
  questions,
  records,
}: Props) {
  const [open, setOpen] = useState(false)

  function toggleSection(id: SectionId) {
    onSectionsChange(
      selectedSections.includes(id)
        ? selectedSections.filter((s) => s !== id)
        : [...selectedSections, id],
    )
  }

  function toggleType(type: QuestionType) {
    onTypesChange(
      selectedTypes.includes(type)
        ? selectedTypes.filter((t) => t !== type)
        : [...selectedTypes, type],
    )
  }

  return (
    <section className={'filter-panel' + (open ? ' mobile-open' : '')} aria-label="考察范围与题型筛选">
      <button
        className="filter-mobile-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="filter-summary">
          已选 <strong>{selectedSections.length}</strong>/5 板块 · <strong>{selectedTypes.length}</strong>/5 题型
        </span>
        <span className="filter-toggle-text">{open ? '收起筛选' : '筛选'}</span>
      </button>

      <div className="filter-body">
        <div className="filter-row">
          <div className="filter-heading">
            <span>考察板块</span>
            <button className="link-btn" onClick={() => onSectionsChange(sections.map((s) => s.id))}>
              全选
            </button>
            <button className="link-btn" onClick={() => onSectionsChange([])}>
              清空
            </button>
          </div>
          <div className="section-checks">
            {sections.map((section) => {
              const list = questions.filter((q) => q.section === section.id)
              const done = list.filter((q) => records[q.id]?.seen).length
              const checked = selectedSections.includes(section.id)
              return (
                <label key={section.id} className={'section-check' + (checked ? ' checked' : '')}>
                  <input type="checkbox" checked={checked} onChange={() => toggleSection(section.id)} />
                  <span className="dot" style={{ backgroundColor: section.color }} />
                  <span className="section-name">{section.name}</span>
                  <span className="count">
                    {done}/{list.length}
                  </span>
                </label>
              )
            })}
          </div>
        </div>

        <div className="filter-row">
          <div className="filter-heading">
            <span>题型</span>
            <button className="link-btn" onClick={() => onTypesChange([...ALL_TYPES])}>
              全选
            </button>
            <button className="link-btn" onClick={() => onTypesChange([])}>
              清空
            </button>
          </div>
          <div className="type-chips">
            {ALL_TYPES.map((type) => {
              const checked = selectedTypes.includes(type)
              const count = questions.filter(
                (q) => q.type === type && selectedSections.includes(q.section),
              ).length
              return (
                <button
                  key={type}
                  className={'type-chip' + (checked ? ' active' : '')}
                  onClick={() => toggleType(type)}
                  aria-pressed={checked}
                >
                  {TYPE_LABELS[type]}
                  <span className="chip-count">{count}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
