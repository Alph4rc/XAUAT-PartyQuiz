import { useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { KnowledgeCard, Section, SectionId } from '../types'
import { filterKnowledge } from '../lib/session'

interface Props {
  cards: KnowledgeCard[]
  sections: Section[]
  selectedSections: SectionId[]
}

export function KnowledgeView({ cards, sections, selectedSections }: Props) {
  const [query, setQuery] = useState('')
  const visible = useMemo(
    () => filterKnowledge(cards, selectedSections, query),
    [cards, selectedSections, query],
  )
  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections])

  return (
    <div className="knowledge-view">
      <div className="knowledge-toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="搜索知识点、老师或主题"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="hint">共 {visible.length} 张知识点卡片</span>
      </div>

      {visible.length === 0 ? (
        <div className="empty-state">
          <h2>没有找到知识点</h2>
          <p>请调整上方勾选的考察板块或搜索词。</p>
        </div>
      ) : (
        <div className="knowledge-list">
          {visible.map((card, i) => {
            const section = sectionMap.get(card.section)
            const lecture = card.lecture
            return (
              <details key={card.id} className="knowledge-card" open={i === 0 && !query}>
                <summary>
                  <span className="section-badge" style={{ backgroundColor: section?.color ?? '#9E2A2B' }}>
                    {section?.short ?? card.section}
                  </span>
                  <span className="knowledge-heading">
                    <span className="knowledge-title">{card.title}</span>
                    <span className="lecture-line">
                      {lecture ? `${lecture.number} · ${lecture.teacher}` : '团章 / 课堂补充'}
                    </span>
                  </span>
                </summary>
                <div className="knowledge-content">
                  {lecture ? (
                    <div className="lecture-meta">
                      {lecture.note && <div className="lecture-series">{lecture.note}</div>}
                      <div className="lecture-topic">
                        <span className="lecture-number">{lecture.number}</span>
                        《{lecture.topic}》
                      </div>
                      <div className="lecture-teacher">
                        主讲人：<strong>{lecture.teacher}</strong> · {lecture.position}
                      </div>
                    </div>
                  ) : (
                    <div className="lecture-meta lecture-meta-none">
                      团章 / 课堂讲义补充，无对应党课主讲人
                    </div>
                  )}
                  {card.examTips && <div className="exam-tip">★ {card.examTips}</div>}
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{card.content}</ReactMarkdown>
                </div>
              </details>
            )
          })}
        </div>
      )}
    </div>
  )
}
