import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getResponse } from '../lib/api'

export default function ReviewPage() {
  const { id } = useParams()
  const [resp, setResp] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    (async () => {
      setLoading(true)
      try { if (id) setResp(await getResponse(Number(id))) }
      finally { setLoading(false) }
    })()
  }, [id])

  if (loading) return <div className="container"><p>Loading…</p></div>
  if (!resp) return <div className="container"><p>Response not found.</p></div>

  const { survey, answers } = resp
  const qMap = new Map<number, any>(survey.questions.map((q: any) => [q.id, q]))
  const renderValue = (v:any) => Array.isArray(v) ? v.join(', ') : (typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v))

  return (
    <div className="container">
      <div className="card">
        <h1 className="text-2xl font-semibold mb-2">Submission Review</h1>
        <p className="help mb-4">Submitted on <strong>{new Date(resp.createdAt).toLocaleString()}</strong></p>
        <div className="space-y-4">
          {answers.map((a: any) => (
            <div key={a.id} className="border border-slate-200 rounded-xl p-4">
              <div className="text-sm text-slate-500 mb-1">{qMap.get(a.questionId)?.title ?? `Question ${a.questionId}`}</div>
              <div className="font-medium">{renderValue(a.value)}</div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Link to={`/survey/${survey.id}`} className="btn btn-secondary">Fill again</Link>
        </div>
      </div>
    </div>
  )
}
