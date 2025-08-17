import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const router = Router();

const AnswerSchema = z.object({
  questionId: z.number(),
  value: z.any()
});
const SubmitSchema = z.object({
  surveyId: z.number(),
  answers: z.array(AnswerSchema).min(1)
});

async function validateAnswers(surveyId: number, answers: {questionId:number, value:any}[]) {
  const questions = await prisma.question.findMany({ where: { surveyId }});
  const qMap = new Map(questions.map(q => [q.id, q]));

  const errors: Record<number, string> = {};
  for (const ans of answers) {
    const q: any = qMap.get(ans.questionId);
    if (!q) { errors[ans.questionId] = 'Unknown question'; continue; }

    const required = q.required;
    const type = q.type as string;
    const opts = (q.options as any) ?? null;
    const val = ans.value;

    if (required && (val === undefined || val === null || (typeof val === 'string' && val.trim() === '') || (Array.isArray(val) && val.length === 0))) {
      errors[q.id] = 'This question is required';
      continue;
    }
    if (val === undefined || val === null || (typeof val === 'string' && val.trim() === '')) continue;

    switch (type) {
      case 'TEXT':
      case 'TEXTAREA':
        if (typeof val !== 'string') errors[q.id] = 'Expected text';
        break;
      case 'NUMBER':
        if (typeof val !== 'number' || Number.isNaN(val)) errors[q.id] = 'Expected number';
        break;
      case 'DATE':
        if (typeof val !== 'string' || Number.isNaN(Date.parse(val))) errors[q.id] = 'Expected date string (YYYY-MM-DD)';
        break;
      case 'SELECT':
      case 'RADIO':
        if (typeof val !== 'string' || !opts?.includes(val)) errors[q.id] = 'Invalid option';
        break;
      case 'CHECKBOXES':
        if (!Array.isArray(val) || val.some(v => typeof v !== 'string') || val.some(v => !opts?.includes(v))) {
          errors[q.id] = 'Invalid selections';
        }
        break;
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

router.post('/responses', async (req, res) => {
  try {
    const parsed = SubmitSchema.parse(req.body);
    const { surveyId, answers } = parsed;
    const { valid, errors } = await validateAnswers(surveyId, answers);
    if (!valid) return res.status(400).json({ errors });

    const created = await prisma.response.create({
      data: {
        surveyId,
        answers: { create: answers.map(a => ({ questionId: a.questionId, value: a.value as any })) }
      }
    });
    res.status(201).json({ id: created.id });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid payload', details: err.flatten() });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/responses/:id', async (req, res) => {
  const id = Number(req.params.id);
  const response = await prisma.response.findUnique({
    where: { id },
    include: {
      survey: { include: { questions: true } },
      answers: true
    }
  });
  if (!response) return res.status(404).json({ error: 'Not found' });
  res.json(response);
});

export default router;
