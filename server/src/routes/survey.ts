import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

router.get('/surveys/:id', async (req, res) => {
  const id = Number(req.params.id);
  const survey = await prisma.survey.findUnique({
    where: { id },
    include: { questions: { orderBy: { order: 'asc' } } }
  });
  if (!survey) return res.status(404).json({ error: 'Survey not found' });
  res.json(survey);
});

export default router;
