import { useMemo, useState } from 'react'
import type { PracticeMode, Question, QuestionRecord, Section, SectionId, QuestionType } from '../types'
import { TYPE_LABELS } from '../types'
import { filterQuestions } from '../lib/session'

interface Props {
  questions: Question[]
  sections: Section[]
  selectedSections: SectionId[]
  selectedTypes: QuestionType[]
  records: Record<string, QuestionRecord>
  onPractice: (mode: PracticeMode) => void
  onToggleFavorite: (questionId: string) => void
  onClearWrong: (questionId: string) => void
}

export function WrongBook({
  questions,
  sections,
  selectedSections,
  selectedTypes,
  records,
  onPractice,
  onToggleFavorite,
  onClearWrong,
}: Props) {
  const [tab, setTab] = useState<'wrong' | 'favorite'>('wrong')
  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections])
  const filtered = useMemo(
    () => filterQuestions(questions, { sections: selectedSections, types: selectedTypes }),
    [questions, selectedSections, selectedTypes],
  )
  const list = filtered.filter((q) =>
    tab === 'wrong' ? records[q.id]?.wrong : records[q.id]?.favorite,
  )

  return (
    <div className="wrong-book">
      <div className="wrong-header">
        <div className="segmented">
          <button
            className={tab === 'wrong' ? 'active' : ''}
            onClick={() => setTab('wrong')}
          >
            错题本
          </button>
          <button
            className={tab === 'favorite' ? 'active' : ''}
            onClick={() => setTab('favorite')}
          >
            收藏
          </button>
        </div>
        <button
          className="btn primary"
          onClick={() => onPractice(tab)}
          disabled={list.length === 0}
        >
          {tab === 'wrong' ? '只练这些错题' : '只练这些收藏'}
        </button>
      </div>

      {list.length === 0 ? (
        <div className="empty-state">
          <h2>{tab === 'wrong' ? '错题本是空的' : '还没有收藏题目'}</h2>
          <p>
            {tab === 'wrong'
              ? '做错的题或自评「需复习」的简答、论述题会自动收进来，答对后自动移出。'
              : '做题时点题目右上角的「收藏」，就可以在这里集中回看。'}
          </p>
        </div>
      ) : (
        <ul className="wrong-list">
          {list.map((q) => {
            const section = sectionMap.get(q.section)
            return (
              <li key={q.id} className="wrong-item">
                <div className="wrong-meta">
                  <span className="section-badge" style={{ backgroundColor: section?.color ?? '#9E2A2B' }}>
                    {section?.name ?? q.section}
                  </span>
                  <span className="type-badge">{TYPE_LABELS[q.type]}</span>
                </div>
                <div className="wrong-stem">{q.stem}</div>
                <div className="wrong-actions">
                  {tab === 'wrong' ? (
                    <button className="btn small" onClick={() => onClearWrong(q.id)}>
                      移出错题
                    </button>
                  ) : (
                    <button className="btn small" onClick={() => onToggleFavorite(q.id)}>
                      取消收藏
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
