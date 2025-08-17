import React from 'react'
export default function ProgressBar({ current, total }: { current: number; total: number }) {
  const pct = Math.round(((current + 1) / total) * 100)
  return (
    <div className="w-full mb-4">
      <div className="flex justify-between mb-1 text-sm text-slate-600">
        <span>Progress</span><span>{pct}%</span>
      </div>
      <div className="progress"><div className="progress-inner" style={{ width: `${pct}%` }} /></div>
    </div>
  )
}
