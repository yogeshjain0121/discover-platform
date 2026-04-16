import { Router, Request, Response } from 'express';
import { getUserById, upsertUser } from '../db';

const router = Router();

router.post('/profile', (req: Request, res: Response) => {
  const user = upsertUser(req.body);
  res.json(user);
});

router.get('/:id', (req: Request, res: Response) => {
  const user = getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

export default router;
