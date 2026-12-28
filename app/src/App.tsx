import { useEffect, useMemo, useState } from 'react'
import questionsData from './data/questions.json'
import sectionsData from './data/sections.json'
import knowledgeData from './data/knowledge.json'
import type {
  KnowledgeCard,
  PracticeMode,
  Question,
  QuestionRecord,
  Section,
  Settings,
  StoreData,
} from './types'
import { ALL_TYPES, TYPE_LABELS } from './types'
import { loadStore, saveStore } from './lib/storage'
import { SectionFilter } from './components/SectionFilter'
import { PracticeView } from './components/PracticeView'
import { KnowledgeView } from './components/KnowledgeView'
import { WrongBook } from './components/WrongBook'
import { StatsView } from './components/StatsView'

const QUESTIONS = questionsData as unknown as Question[]
const SECTIONS = sectionsData as unknown as Section[]
const KNOWLEDGE = knowledgeData as unknown as KnowledgeCard[]
const SECTION_IDS = SECTIONS.map((s) => s.id)

type View = 'practice' | 'knowledge' | 'wrong' | 'stats' | 'about'

const TABS: { id: View; label: string }[] = [
  { id: 'practice', label: '练习' },
  { id: 'knowledge', label: '知识点' },
  { id: 'wrong', label: '错题本' },
  { id: 'stats', label: '统计' },
  { id: 'about', label: '说明' },
]

export default function App() {
  const [store, setStore] = useState<StoreData>(() =>
    loadStore(window.localStorage, SECTION_IDS, ALL_TYPES),
  )
  const [storageError, setStorageError] = useState(false)
  const [view, setView] = useState<View>('practice')
  const [mode, setMode] = useState<PracticeMode>('all')

  useEffect(() => {
    const ok = saveStore(window.localStorage, store)
    setStorageError(!ok)
  }, [store])

  const wrongCount = useMemo(
    () => QUESTIONS.filter((q) => store.records[q.id]?.wrong).length,
    [store.records],
  )

  function patchStore(patch: Partial<StoreData>) {
    setStore((prev) => ({ ...prev, ...patch }))
  }

  function handleRecord(questionId: string, correct: boolean) {
    setStore((prev) => {
      const old: QuestionRecord = prev.records[questionId] ?? {
        seen: false,
        wrong: false,
        favorite: false,
      }
      const next: QuestionRecord = {
        ...old,
        seen: true,
        wrong: !correct,
      }
      if (!old.seen) next.firstCorrect = correct
      return { ...prev, records: { ...prev.records, [questionId]: next } }
    })
  }

  function handleToggleFavorite(questionId: string) {
    setStore((prev) => {
      const old: QuestionRecord = prev.records[questionId] ?? {
        seen: false,
        wrong: false,
        favorite: false,
      }
      return {
        ...prev,
        records: {
          ...prev.records,
          [questionId]: { ...old, favorite: !old.favorite },
        },
      }
    })
  }

  function handleClearWrong(questionId: string) {
    setStore((prev) => {
      const old = prev.records[questionId]
      if (!old) return prev
      return {
        ...prev,
        records: { ...prev.records, [questionId]: { ...old, wrong: false } },
      }
    })
  }

  function handleDraft(questionId: string, value: string) {
    setStore((prev) => ({ ...prev, drafts: { ...prev.drafts, [questionId]: value } }))
  }

  function handleReset() {
    setStore((prev) => ({ ...prev, records: {}, drafts: {} }))
    setMode('all')
  }

  function handleSettings(patch: Partial<Settings>) {
    setStore((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
  }

  function practiceMode(next: PracticeMode) {
    setMode(next)
    setView('practice')
  }

  const sourceStats = useMemo(() => {
    const counts = { tju: 0, ccnu: 0, class: 0 }
    for (const q of QUESTIONS) counts[q.source] += 1
    return counts
  }, [])

  const showFilter = view !== 'about'

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark">党</span>
            <div>
              <h1>XAUAT-PartyQuiz</h1>
              <p>党课刷题 · 考纲五大板块</p>
            </div>
          </div>
          <nav className="tabs" aria-label="主导航">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                className={'tab' + (view === tab.id ? ' active' : '')}
                onClick={() => setView(tab.id)}
              >
                {tab.label}
                {tab.id === 'wrong' && wrongCount > 0 && <span className="tab-badge">{wrongCount}</span>}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {storageError && (
        <div className="storage-warning">
          浏览器本地存储不可用，本次答题进度和草稿在刷新后会丢失。
        </div>
      )}

      <div className="container">
        {showFilter && (
          <SectionFilter
            sections={SECTIONS}
            selectedSections={store.selectedSections}
            onSectionsChange={(selectedSections) => patchStore({ selectedSections })}
            selectedTypes={store.selectedTypes}
            onTypesChange={(selectedTypes) => patchStore({ selectedTypes })}
            questions={QUESTIONS}
            records={store.records}
          />
        )}

        {view === 'practice' && (
          <PracticeView
            questions={QUESTIONS}
            sections={SECTIONS}
            selectedSections={store.selectedSections}
            selectedTypes={store.selectedTypes}
            records={store.records}
            drafts={store.drafts}
            settings={store.settings}
            mode={mode}
            onModeChange={setMode}
            onSettingsChange={handleSettings}
            onRecord={handleRecord}
            onDraft={handleDraft}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {view === 'knowledge' && (
          <KnowledgeView
            cards={KNOWLEDGE}
            sections={SECTIONS}
            selectedSections={store.selectedSections}
          />
        )}

        {view === 'wrong' && (
          <WrongBook
            questions={QUESTIONS}
            sections={SECTIONS}
            selectedSections={store.selectedSections}
            selectedTypes={store.selectedTypes}
            records={store.records}
            onPractice={practiceMode}
            onToggleFavorite={handleToggleFavorite}
            onClearWrong={handleClearWrong}
          />
        )}

        {view === 'stats' && (
          <StatsView
            questions={QUESTIONS}
            sections={SECTIONS}
            selectedSections={store.selectedSections}
            selectedTypes={store.selectedTypes}
            records={store.records}
            onReset={handleReset}
          />
        )}

        {view === 'about' && (
          <div className="about-view">
            <h2>关于本站</h2>
            <p>
              这是一个纯前端、无后端、无账号、无外部请求的党课结业考试复习工具。所有答题记录、错题、收藏和草稿只保存在当前浏览器的
              localStorage 中，不会上传。
            </p>
            <h3>题目来源</h3>
            <p>
              现有题库共 <strong>{QUESTIONS.length}</strong> 道，覆盖党章、党史、党团基础知识、长征精神、二十届五中全会相关时政五个板块。题目以样卷题库中符合本校考纲的部分为主，课堂讲义补充样卷没有覆盖的考点：
            </p>
            <ul>
              <li>样卷题库（CCNU 题库筛选）：{sourceStats.ccnu} 道</li>
              <li>样卷题库（TJU 题库筛选）：{sourceStats.tju} 道</li>
              <li>课堂讲义补充：{sourceStats.class} 道</li>
            </ul>
            <h3>知识点</h3>
            <p>
              共 <strong>{KNOWLEDGE.length}</strong> 张知识点卡片，内容来自样卷复习资料中符合考纲的表述，以及课堂笔记中的党章、党团、长征精神和二十届五中全会材料。
            </p>
            <h3>使用提醒</h3>
            <ul>
              <li>样卷来自其他学校，只筛选了与本校考纲五大板块一致的内容；外校校史、校情和无关时政已剔除。</li>
              <li>题库不是官方答案，如与老师课件、现行党章团章有出入，以官方材料为准。</li>
              <li>选项可以乱序，请按选项内容记忆，不要按 A/B/C/D 的位置记。</li>
              <li>客观简答和主观论述采用「参考答案＋自评」，不会假装能自动判断语义。</li>
            </ul>
          </div>
        )}
      </div>

      <footer className="app-footer">
        <span>本地离线 · 进度只存本机</span>
        <span>
          题型：{ALL_TYPES.map((t) => TYPE_LABELS[t]).join(' / ')}
        </span>
      </footer>
    </div>
  )
}
