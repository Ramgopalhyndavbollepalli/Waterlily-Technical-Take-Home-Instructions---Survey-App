import React from 'react'

type Props = {
  canPrev: boolean
  canNext: boolean
  isLast: boolean
  onPrev: () => void
  onNext: () => void
  onSubmit: () => void
}
export default function Controls({ canPrev, canNext, isLast, onPrev, onNext, onSubmit }: Props) {
  return (
    <div className="mt-6 flex items-center justify-between">
      <button className={`btn btn-secondary ${!canPrev ? 'btn-disabled' : ''}`} onClick={onPrev} disabled={!canPrev}>Previous</button>
      {isLast
        ? <button className={`btn btn-primary ${!canNext ? 'btn-disabled' : ''}`} onClick={onSubmit} disabled={!canNext}>Submit</button>
        : <button className={`btn btn-primary ${!canNext ? 'btn-disabled' : ''}`} onClick={onNext} disabled={!canNext}>Next</button>}
    </div>
  )
}
