import { useState } from 'react'
import type { ShortQuestion as ShortQuestionType } from '../types'
import { matchedKeyPoints } from '../lib/normalize'

interface Props {
  question: ShortQuestionType
  draft: string
  onDraft: (value: string) => void
  onJudged: (correct: boolean) => void
}

export function ShortQuestion({ question, draft, onDraft, onJudged }: Props) {
  const [revealed, setRevealed] = useState(false)
  const [assessment, setAssessment] = useState<'correct' | 'wrong' | null>(null)
  const matched = revealed ? matchedKeyPoints(question.keyPoints, draft) : []

  function judge(correct: boolean) {
    if (assessment) return
    setAssessment(correct ? 'correct' : 'wrong')
    onJudged(correct)
  }

  function reset() {
    setRevealed(false)
    setAssessment(null)
  }

  return (
    <div className="question-body">
      <textarea
        className="answer-textarea"
        rows={5}
        placeholder="先自己写出要点，再查看参考答案"
        value={draft}
        disabled={revealed}
        onChange={(e) => onDraft(e.target.value)}
      />
      {!revealed ? (
        <div className="actions">
          <button className="btn primary" onClick={() => setRevealed(true)} disabled={!draft.trim()}>
            提交并查看参考答案
          </button>
        </div>
      ) : (
        <div className="feedback neutral">
          <div className="feedback-title">参考答案</div>
          <div className="reference-answer">{question.referenceAnswer}</div>
          {question.keyPoints.length > 0 && (
            <>
              <div className="keypoints-title">
                要点命中 {matched.length} / {question.keyPoints.length}
              </div>
              <div className="keypoints">
                {question.keyPoints.map((point) => (
                  <span
                    key={point}
                    className={'keypoint' + (matched.includes(point) ? ' hit' : '')}
                  >
                    {point}
                  </span>
                ))}
              </div>
            </>
          )}
          <div className="explanation">解析：{question.explanation}</div>
          {!assessment ? (
            <div className="actions self-check">
              <span className="hint">对照参考答案自评：</span>
              <button className="btn good-btn" onClick={() => judge(true)}>
                我答对了
              </button>
              <button className="btn bad-btn" onClick={() => judge(false)}>
                需复习
              </button>
            </div>
          ) : (
            <div className={'assessment ' + assessment}>
              已记录：{assessment === 'correct' ? '答对' : '需复习'}
              <button className="btn small" onClick={reset}>
                重新自评
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
