import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getSurvey, submitResponses, type Survey, type Question } from '../lib/api'
import QuestionRenderer from '../components/QuestionRenderer'
import Controls from '../components/Controls'
import ProgressBar from '../components/ProgressBar'

type Errors = Record<number, string | undefined>

export default function SurveyPage() {
  const { id } = useParams()
  const surveyId = Number(id ?? 1)
  const [survey, setSurvey] = useState<Survey | null>(null)
  const [loading, setLoading] = useState(true)
  const [index, setIndex] = useState(0)
  const [values, setValues] = useState<Record<number, any>>({})
  const [errors, setErrors] = useState<Errors>({})
  const navigate = useNavigate()

  useEffect(() => {
    (async () => {
      setLoading(true)
      try { setSurvey(await getSurvey(surveyId)) }
      finally { setLoading(false) }
    })()
  }, [surveyId])

  const total = survey?.questions.length ?? 0
  const isLast = index === total - 1
  const currentQuestion = useMemo(() => survey ? survey.questions[index] : null, [survey, index])

  function setValue(questionId: number, value: any) {
    setValues(prev => ({ ...prev, [questionId]: value }))
    setErrors(prev => ({ ...prev, [questionId]: undefined }))
  }

  function validateOne(q: Question, value: any): string | undefined {
    if (q.required) {
      if (value === undefined || value === null || (typeof value === 'string' && value.trim() === '')) return 'This question is required.'
      if (Array.isArray(value) && value.length === 0) return 'This question is required.'
    }
    if (q.type === 'NUMBER' && value !== '' && typeof value !== 'number') return 'Please enter a valid number.'
    if (q.type === 'SELECT' && value && !(q.options ?? []).includes(value)) return 'Invalid selection.'
    if (q.type === 'RADIO' && value && !(q.options ?? []).includes(value)) return 'Invalid selection.'
    if (q.type === 'CHECKBOXES' && value && Array.isArray(value)) {
      const invalid = value.some(v => !(q.options ?? []).includes(v))
      if (invalid) return 'Invalid selection(s).'
    }
    return undefined
  }

  function canProceed(q: Question | null): boolean {
    if (!q) return false
    return !validateOne(q, values[q.id])
  }

  async function handleNext() {
    if (!currentQuestion) return
    const err = validateOne(currentQuestion, values[currentQuestion.id])
    if (err) { setErrors(prev => ({ ...prev, [currentQuestion.id]: err })); return }
    setIndex(i => i + 1)
  }

  function handlePrev() { setIndex(i => Math.max(0, i - 1)) }

  async function handleSubmit() {
    if (!survey) return
    const errs: Errors = {}
    for (const q of survey.questions) {
      const e = validateOne(q, values[q.id])
      if (e) errs[q.id] = e
    }
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    const answers = survey.questions.map(q => ({ questionId: q.id, value: values[q.id] === '' ? null : values[q.id] }))
    const { id } = await submitResponses({ surveyId: survey.id, answers })
    navigate(`/review/${id}`)
  }

  if (loading) return <div className="container"><p>Loading…</p></div>
  if (!survey) return <div className="container"><p>Survey not found.</p></div>

  return (
    <div className="container">
      <div className="card">
        <h1 className="text-2xl font-semibold mb-2">{survey.title}</h1>
        {survey.description && <p className="help mb-4">{survey.description}</p>}
        <ProgressBar current={index} total={total} />
        {currentQuestion && (
          <div className="mt-4">
            <QuestionRenderer
              question={currentQuestion}
              value={values[currentQuestion.id]}
              onChange={(v) => setValue(currentQuestion.id, v)}
              error={errors[currentQuestion.id]}
            />
            <Controls
              canPrev={index > 0}
              canNext={canProceed(currentQuestion)}
              isLast={isLast}
              onPrev={handlePrev}
              onNext={handleNext}
              onSubmit={handleSubmit}
            />
          </div>
        )}
      </div>
    </div>
  )
}
