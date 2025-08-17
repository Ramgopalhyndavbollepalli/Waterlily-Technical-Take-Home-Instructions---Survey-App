import axios from 'axios'

const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export type Question = {
  id: number
  surveyId: number
  order: number
  type: 'TEXT' | 'NUMBER' | 'DATE' | 'SELECT' | 'RADIO' | 'CHECKBOXES' | 'TEXTAREA'
  title: string
  description?: string | null
  required: boolean
  options?: string[] | null
}

export type Survey = {
  id: number
  title: string
  description?: string | null
  questions: Question[]
}

export async function getSurvey(id: number) {
  const { data } = await axios.get(`${API}/surveys/${id}`)
  return data as Survey
}

export async function submitResponses(body: { surveyId: number; answers: { questionId: number; value: any }[] }) {
  const { data } = await axios.post(`${API}/responses`, body)
  return data as { id: number }
}

export async function getResponse(id: number) {
  const { data } = await axios.get(`${API}/responses/${id}`)
  return data as any
}
