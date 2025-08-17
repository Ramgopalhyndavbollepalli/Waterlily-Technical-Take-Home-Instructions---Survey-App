import express from 'express'
import cors from 'cors'
import surveyRouter from './routes/survey'
import responsesRouter from './routes/responses'

const app = express()

app.use(cors({ origin: ['http://localhost:5173'] }))
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() })
})

app.use('/api', surveyRouter)
app.use('/api', responsesRouter)

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
