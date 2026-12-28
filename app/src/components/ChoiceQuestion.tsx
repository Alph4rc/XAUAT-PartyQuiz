import { useMemo, useState } from 'react'
import type { MultipleQuestion, SingleQuestion } from '../types'
import { checkChoice } from '../lib/normalize'
import { shuffle } from '../lib/session'

interface Props {
  question: SingleQuestion | MultipleQuestion
  shuffleOptions: boolean
  onJudged: (correct: boolean) => void
}

export function ChoiceQuestion({ question, shuffleOptions, onJudged }: Props) {
  const [selected, setSelected] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const multiple = question.type === 'multiple'

  const orderedOptions = useMemo(
    () => (shuffleOptions ? shuffle(question.options) : question.options),
    [question.id, shuffleOptions],
  )

  const isCorrect = submitted && checkChoice(question, selected)

  function toggle(key: string) {
    if (submitted) return
    if (multiple) {
      setSelected((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]))
    } else {
      setSelected([key])
    }
  }

  function submit() {
    if (selected.length === 0) return
    setSubmitted(true)
    onJudged(checkChoice(question, selected))
  }

  function reset() {
    setSelected([])
    setSubmitted(false)
  }

  const correctKeys = [...question.answer].sort()

  return (
    <div className="question-body">
      <div className="options" role={multiple ? 'group' : 'radiogroup'}>
        {orderedOptions.map((option) => {
          const picked = selected.includes(option.key)
          const isAnswer = question.answer.includes(option.key)
          let cls = 'option'
          if (picked) cls += ' picked'
          if (submitted) {
            if (isAnswer) cls += ' is-correct'
            else if (picked) cls += ' is-wrong'
          }
          return (
            <label key={option.key} className={cls}>
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={question.id}
                checked={picked}
                disabled={submitted}
                onChange={() => toggle(option.key)}
              />
              <span className="option-key">{option.key}</span>
              <span className="option-text">{option.text}</span>
            </label>
          )
        })}
      </div>

      {!submitted ? (
        <div className="actions">
          <button className="btn primary" onClick={submit} disabled={selected.length === 0}>
            提交答案
          </button>
          {multiple && <span className="hint">多选题需选全、选对</span>}
        </div>
      ) : (
        <div className={'feedback ' + (isCorrect ? 'good' : 'bad')}>
          <div className="feedback-title">{isCorrect ? '回答正确' : '回答有误'}</div>
          <div className="answer-line">正确答案：{correctKeys.join('、')}</div>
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
