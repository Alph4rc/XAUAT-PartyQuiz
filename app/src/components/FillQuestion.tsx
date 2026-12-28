import { useState } from 'react'
import type { FillQuestion as FillQuestionType } from '../types'
import { checkFill, normalizeText } from '../lib/normalize'

interface Props {
  question: FillQuestionType
  onJudged: (correct: boolean) => void
}

export function FillQuestion({ question, onJudged }: Props) {
  const [values, setValues] = useState<string[]>(() => question.blanks.map(() => ''))
  const [submitted, setSubmitted] = useState(false)
  const correct = submitted && checkFill(question.blanks, values)
  const segments = question.stem.split('____')

  function submit() {
    if (values.some((v) => !v.trim())) return
    setSubmitted(true)
    onJudged(checkFill(question.blanks, values))
  }

  function reset() {
    setValues(question.blanks.map(() => ''))
    setSubmitted(false)
  }

  return (
    <div className="question-body">
      <div className="fill-stem">
        {segments.map((segment, i) => (
          <span key={i}>
            {segment}
            {i < question.blanks.length && (
              <span
                className={
                  'blank-marker' +
                  (submitted
                    ? normalizeText(values[i]) === normalizeText(question.blanks[i][0])
                      ? ' is-correct'
                      : ' is-wrong'
                    : '')
                }
              >
                （{i + 1}）
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="fill-inputs">
        {question.blanks.map((accepted, i) => (
          <label key={i} className="fill-input-row">
            <span className="fill-input-label">第 {i + 1} 空</span>
            <input
              className={
                'blank-input' +
                (submitted
                  ? normalizeText(values[i]) === normalizeText(accepted[0])
                    ? ' is-correct'
                    : ' is-wrong'
                  : '')
              }
              value={values[i] ?? ''}
              disabled={submitted}
              placeholder="填写答案"
              aria-label={`第 ${i + 1} 空`}
              onChange={(e) => {
                const next = [...values]
                next[i] = e.target.value
                setValues(next)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !submitted) submit()
              }}
            />
          </label>
        ))}
      </div>

      {!submitted ? (
        <div className="actions">
          <button className="btn primary" onClick={submit} disabled={values.some((v) => !v.trim())}>
            提交答案
          </button>
        </div>
      ) : (
        <div className={'feedback ' + (correct ? 'good' : 'bad')}>
          <div className="feedback-title">{correct ? '回答正确' : '回答有误'}</div>
          <div className="answer-line">
            参考答案：{question.blanks.map((b, i) => `${i + 1}. ${b[0]}`).join('　')}
          </div>
          <div className="explanation">解析：{question.explanation}</div>
          <div className="actions">
            <button className="btn" onClick={reset}>
              再做一次
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
