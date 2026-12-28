import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  PracticeMode,
  Question,
  QuestionRecord,
  QuestionType,
  Section,
  SectionId,
  Settings,
} from '../types'
import { buildPool } from '../lib/session'
import { QuestionCard } from './QuestionCard'

interface Props {
  questions: Question[]
  sections: Section[]
  selectedSections: SectionId[]
  selectedTypes: QuestionType[]
  records: Record<string, QuestionRecord>
  drafts: Record<string, string>
  settings: Settings
  mode: PracticeMode
  onModeChange: (mode: PracticeMode) => void
  onSettingsChange: (patch: Partial<Settings>) => void
  onRecord: (questionId: string, correct: boolean) => void
  onDraft: (questionId: string, value: string) => void
  onToggleFavorite: (questionId: string) => void
}

const MODE_LABELS: { value: PracticeMode; label: string }[] = [
  { value: 'all', label: '全部题目' },
  { value: 'unseen', label: '只练未做' },
  { value: 'wrong', label: '只练错题' },
  { value: 'favorite', label: '只练收藏' },
]

export function PracticeView({
  questions,
  sections,
  selectedSections,
  selectedTypes,
  records,
  drafts,
  settings,
  mode,
  onModeChange,
  onSettingsChange,
  onRecord,
  onDraft,
  onToggleFavorite,
}: Props) {
  const [pool, setPool] = useState<Question[]>([])
  const [index, setIndex] = useState(0)
  const [answered, setAnswered] = useState<Record<string, boolean>>({})
  const [nonce, setNonce] = useState(0)
  const recordsRef = useRef(records)
  recordsRef.current = records

  const sectionKey = selectedSections.join('|')
  const typeKey = selectedTypes.join('|')

  useEffect(() => {
    const filters = {
      sections: sectionKey ? (sectionKey.split('|') as SectionId[]) : [],
      types: typeKey ? (typeKey.split('|') as QuestionType[]) : [],
    }
    const next = buildPool(
      questions,
      filters,
      mode,
      recordsRef.current,
      settings.randomOrder,
    )
    setPool(next)
    setIndex(0)
    setAnswered({})
  }, [questions, sectionKey, typeKey, mode, settings.randomOrder, nonce])

  const current = pool[index]
  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections])
  const record = current ? records[current.id] : undefined
  const scopeCount = questions.filter(
    (q) => selectedSections.includes(q.section) && selectedTypes.includes(q.type),
  ).length

  function go(delta: number) {
    setIndex((i) => Math.min(pool.length - 1, Math.max(0, i + delta)))
  }

  function handleJudged(correct: boolean) {
    if (!current) return
    setAnswered((prev) => ({ ...prev, [current.id]: correct }))
    onRecord(current.id, correct)
  }

  const modeSelect = (
    <select value={mode} onChange={(e) => onModeChange(e.target.value as PracticeMode)}>
      {MODE_LABELS.map((m) => (
        <option key={m.value} value={m.value}>
          {m.label}
        </option>
      ))}
    </select>
  )

  const switches = (
    <>
      <label className="switch">
        <input
          type="checkbox"
          checked={settings.randomOrder}
          onChange={(e) => onSettingsChange({ randomOrder: e.target.checked })}
        />
        <span>随机题序</span>
      </label>
      <label className="switch">
        <input
          type="checkbox"
          checked={settings.shuffleOptions}
          onChange={(e) => onSettingsChange({ shuffleOptions: e.target.checked })}
        />
        <span>打乱选项</span>
      </label>
    </>
  )

  const navGrid = (
    <div className="nav-grid">
      {pool.map((q, i) => {
        const state = answered[q.id]
        const cls =
          'nav-cell' +
          (i === index ? ' current' : '') +
          (state === true ? ' good' : state === false ? ' bad' : '')
        return (
          <button
            key={q.id}
            className={cls}
            onClick={() => setIndex(i)}
            aria-label={`第 ${i + 1} 题`}
          >
            {i + 1}
          </button>
        )
      })}
    </div>
  )

  if (pool.length === 0) {
    return (
      <div className="empty-state">
        <h2>当前范围没有可练习的题目</h2>
        <p>
          {mode === 'wrong'
            ? '错题本在这个范围内还是空的，答错的题会自动进来。'
            : mode === 'favorite'
              ? '还没有收藏题目，做题时点右上角「收藏」即可加入。'
              : mode === 'unseen'
                ? '这个范围的题都已经做过了，可以切回「全部题目」再练一遍。'
                : '请在上方至少勾选一个考察板块和一个题型。'}
        </p>
        {mode !== 'all' && (
          <button className="btn primary" onClick={() => onModeChange('all')}>
            切到全部题目
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      <div className="mobile-practice-bar">
        <div className="mobile-mode-row">
          <label className="mobile-mode-select">
            <span className="sr-only">练习模式</span>
            {modeSelect}
          </label>
          <button className="btn primary small-btn" onClick={() => setNonce((n) => n + 1)}>
            重新抽题
          </button>
        </div>
        <details className="mobile-settings">
          <summary>设置与题号 · 本轮 {pool.length} 题</summary>
          <div className="mobile-settings-body">
            <div className="mobile-switch-row">{switches}</div>
            <div className="side-info">
              <span>本轮 {pool.length} 题</span>
              <span>当前范围共 {scopeCount} 题</span>
            </div>
            {navGrid}
          </div>
        </details>
      </div>

      <div className="practice-layout">
        <aside className="practice-side">
          <label className="field">
            <span>练习模式</span>
            {modeSelect}
          </label>
          {switches}
          <button className="btn block" onClick={() => setNonce((n) => n + 1)}>
            重新抽题
          </button>

          <div className="side-info">
            <div>
              本轮 <strong>{pool.length}</strong> 题
            </div>
            <div>
              当前范围共 <strong>{scopeCount}</strong> 题
            </div>
          </div>

          <details className="navigator">
            <summary>题号面板</summary>
            {navGrid}
          </details>
        </aside>

        <main className="practice-main">
          <div className="progress-row">
            <span>
              第 <strong>{index + 1}</strong> / {pool.length} 题
            </span>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${((index + 1) / pool.length) * 100}%` }}
              />
            </div>
            {record?.seen && <span className="seen-tag">已做过</span>}
          </div>

          {current && (
            <QuestionCard
              key={current.id}
              question={current}
              section={sectionMap.get(current.section)}
              record={record}
              draft={drafts[current.id] ?? ''}
              shuffleOptions={settings.shuffleOptions}
              onDraft={(value) => onDraft(current.id, value)}
              onJudged={handleJudged}
              onToggleFavorite={() => onToggleFavorite(current.id)}
            />
          )}

          <div className="pager">
            <button className="btn" onClick={() => go(-1)} disabled={index === 0}>
              ← 上一题
            </button>
            <button className="btn primary" onClick={() => go(1)} disabled={index >= pool.length - 1}>
              下一题 →
            </button>
          </div>
        </main>
      </div>
    </>
  )
}
