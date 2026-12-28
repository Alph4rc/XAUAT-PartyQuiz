import { useMemo } from 'react'
import type { Question, QuestionRecord, QuestionType, Section, SectionId } from '../types'
import { TYPE_LABELS } from '../types'
import {
  accuracy,
  filterQuestions,
  statsBySection,
  statsByType,
  type StatsRow,
} from '../lib/session'

interface Props {
  questions: Question[]
  sections: Section[]
  selectedSections: SectionId[]
  selectedTypes: QuestionType[]
  records: Record<string, QuestionRecord>
  onReset: () => void
}

function StatsTable({ rows }: { rows: StatsRow[] }) {
  return (
    <table className="stats-table">
      <thead>
        <tr>
          <th>分类</th>
          <th>题量</th>
          <th>已做</th>
          <th>首答正确</th>
          <th>正确率</th>
          <th>错题</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <td>{row.label}</td>
            <td>{row.total}</td>
            <td>{row.seen}</td>
            <td>{row.correct}</td>
            <td>{accuracy(row.seen, row.correct)}%</td>
            <td>{row.wrong}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function StatsView({ questions, sections, selectedSections, selectedTypes, records, onReset }: Props) {
  const filtered = useMemo(
    () => filterQuestions(questions, { sections: selectedSections, types: selectedTypes }),
    [questions, selectedSections, selectedTypes],
  )
  const sectionRows = statsBySection(filtered, sections, records)
  const typeRows = statsByType(filtered, selectedTypes, TYPE_LABELS, records)
  const seen = filtered.filter((q) => records[q.id]?.seen).length
  const correct = filtered.filter((q) => records[q.id]?.firstCorrect).length
  const wrong = filtered.filter((q) => records[q.id]?.wrong).length

  return (
    <div className="stats-view">
      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-number">{filtered.length}</div>
          <div className="stat-label">当前范围题量</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{seen}</div>
          <div className="stat-label">已做</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{accuracy(seen, correct)}%</div>
          <div className="stat-label">首答正确率</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{wrong}</div>
          <div className="stat-label">当前错题</div>
        </div>
      </div>

      <h3>按板块</h3>
      <StatsTable rows={sectionRows} />
      <h3>按题型</h3>
      <StatsTable rows={typeRows} />
      <p className="hint">
        正确率按每道题的首次作答统计；重做同一题不会改变首答记录，只更新是否仍在错题本。
      </p>
      <button
        className="btn danger"
        onClick={() => {
          if (window.confirm('确定清空全部答题记录、错题、收藏和草稿吗？此操作不可撤销。')) {
            onReset()
          }
        }}
      >
        重置全部进度
      </button>
    </div>
  )
}
