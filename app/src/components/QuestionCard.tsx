import type { Question, QuestionRecord, Section } from '../types'
import { SOURCE_LABELS, TYPE_LABELS } from '../types'
import { FillQuestion } from './FillQuestion'
import { ChoiceQuestion } from './ChoiceQuestion'
import { ShortQuestion } from './ShortQuestion'
import { EssayQuestion } from './EssayQuestion'

interface Props {
  question: Question
  section?: Section
  record?: QuestionRecord
  draft: string
  shuffleOptions: boolean
  onDraft: (value: string) => void
  onJudged: (correct: boolean) => void
  onToggleFavorite: () => void
}

export function QuestionCard({
  question,
  section,
  record,
  draft,
  shuffleOptions,
  onDraft,
  onJudged,
  onToggleFavorite,
}: Props) {
  return (
    <article className="question-card">
      <div className="question-meta">
        <span className="section-badge" style={{ backgroundColor: section?.color ?? '#9E2A2B' }}>
          {section?.name ?? question.section}
        </span>
        <span className="type-badge">{TYPE_LABELS[question.type]}</span>
        <span className="source-label">{SOURCE_LABELS[question.source]}</span>
        <button
          className={'favorite-btn' + (record?.favorite ? ' active' : '')}
          onClick={onToggleFavorite}
          aria-label={record?.favorite ? '取消收藏' : '收藏本题'}
          title={record?.favorite ? '取消收藏' : '收藏本题'}
        >
          {record?.favorite ? '★ 已收藏' : '☆ 收藏'}
        </button>
      </div>

      {question.type !== 'fill' && <h2 className="question-stem">{question.stem}</h2>}

      {question.type === 'fill' && <FillQuestion key={question.id} question={question} onJudged={onJudged} />}
      {(question.type === 'single' || question.type === 'multiple') && (
        <ChoiceQuestion
          key={question.id}
          question={question}
          shuffleOptions={shuffleOptions}
          onJudged={onJudged}
        />
      )}
      {question.type === 'short' && (
        <ShortQuestion
          key={question.id}
          question={question}
          draft={draft}
          onDraft={onDraft}
          onJudged={onJudged}
        />
      )}
      {question.type === 'essay' && (
        <EssayQuestion
          key={question.id}
          question={question}
          draft={draft}
          onDraft={onDraft}
          onJudged={onJudged}
        />
      )}
    </article>
  )
}
