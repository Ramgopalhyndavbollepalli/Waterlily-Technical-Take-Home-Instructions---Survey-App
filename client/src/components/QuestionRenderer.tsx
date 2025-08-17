import React from 'react'
import type { Question } from '../lib/api'

export default function QuestionRenderer({
  question, value, onChange, error
}: { question: Question; value: any; onChange: (val:any)=>void; error?: string }) {
  const { type, title, description, required, options } = question
  return (
    <div>
      <label className="label">{title} {required && <span className="text-red-600">*</span>}</label>
      {description && <p className="help mb-2">{description}</p>}

      {type === 'TEXT' && <input className="input" value={value ?? ''} onChange={e=>onChange(e.target.value)} placeholder="Type here" />}
      {type === 'TEXTAREA' && <textarea className="textarea" rows={4} value={value ?? ''} onChange={e=>onChange(e.target.value)} />}
      {type === 'NUMBER' && (
        <input className="input" type="number" value={value ?? ''} onChange={e=>onChange(e.target.value === '' ? '' : Number(e.target.value))} />
      )}
      {type === 'DATE' && <input className="input" type="date" value={value ?? ''} onChange={e=>onChange(e.target.value)} />}

      {type === 'SELECT' && (
        <select className="select" value={value ?? ''} onChange={e=>onChange(e.target.value)}>
          <option value="" disabled>Select an option</option>
          {(options ?? []).map((opt, i)=> <option key={i} value={opt as string}>{opt as string}</option>)}
        </select>
      )}

      {type === 'RADIO' && (
        <div className="space-y-2">
          {(options ?? []).map((opt, i)=>(
            <label className="flex items-center" key={i}>
              <input className="radio" type="radio" checked={value === opt} onChange={()=>onChange(opt)} name={`q-${question.id}`} />
              <span>{opt as string}</span>
            </label>
          ))}
        </div>
      )}

      {type === 'CHECKBOXES' && (
        <div className="space-y-2">
          {(options ?? []).map((opt, i)=>{
            const checked = Array.isArray(value) ? value.includes(opt) : false
            return (
              <label className="flex items-center" key={i}>
                <input className="checkbox" type="checkbox" checked={checked}
                  onChange={(e)=>{
                    if (e.target.checked) onChange(Array.isArray(value) ? [...value, opt] : [opt])
                    else onChange((Array.isArray(value) ? value : []).filter((v:string)=> v !== opt))
                  }} />
                <span>{opt as string}</span>
              </label>
            )
          })}
        </div>
      )}

      {error && <p className="error mt-2">{error}</p>}
    </div>
  )
}
