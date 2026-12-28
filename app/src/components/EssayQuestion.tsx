import { useState } from 'react'
import type { EssayQuestion as EssayQuestionType } from '../types'

interface Props {
  question: EssayQuestionType
  draft: string
  onDraft: (value: string) => void
  onJudged: (correct: boolean) => void
}

export function EssayQuestion({ question, draft, onDraft, onJudged }: Props) {
  const [revealed, setRevealed] = useState(false)
  const [assessment, setAssessment] = useState<'correct' | 'wrong' | null>(null)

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
        rows={8}
        placeholder="先列出答题提纲，再展开论述；草稿只保存在本机浏览器"
        value={draft}
        disabled={revealed}
        onChange={(e) => onDraft(e.target.value)}
      />
      {!revealed ? (
        <div className="actions">
          <button className="btn primary" onClick={() => setRevealed(true)} disabled={!draft.trim()}>
            提交并查看答题框架
          </button>
        </div>
      ) : (
        <div className="feedback neutral">
          <div className="feedback-title">答题框架</div>
          {question.outline.length > 0 && (
            <ol className="outline-list">
              {question.outline.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          )}
          {question.scoringPoints.length > 0 && (
            <>
              <div className="keypoints-title">评分要点</div>
              <div className="keypoints">
                {question.scoringPoints.map((point) => (
                  <span key={point} className="keypoint">
                    {point}
                  </span>
                ))}
              </div>
            </>
          )}
          <div className="reference-answer">{question.referenceAnswer}</div>
          <div className="explanation">解析：{question.explanation}</div>
          {!assessment ? (
            <div className="actions self-check">
              <span className="hint">对照框架自评：</span>
              <button className="btn good-btn" onClick={() => judge(true)}>
                已掌握
              </button>
              <button className="btn bad-btn" onClick={() => judge(false)}>
                需复习
              </button>
            </div>
          ) : (
            <div className={'assessment ' + assessment}>
              已记录：{assessment === 'correct' ? '已掌握' : '需复习'}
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
