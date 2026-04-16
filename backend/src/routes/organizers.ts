import { Router, Request, Response } from 'express';
import { getOrganizerById, createOrGetOrganizer, getOrganizerDashboard, getEvents } from '../db';

const router = Router();

router.post('/', (req: Request, res: Response) => {
  const { name, email } = req.body;
  if (!name || !email) return res.status(400).json({ error: 'name and email are required' });
  res.json(createOrGetOrganizer(req.body));
});

router.get('/:id', (req: Request, res: Response) => {
  const org = getOrganizerById(req.params.id);
  if (!org) return res.status(404).json({ error: 'Organizer not found' });
  res.json(org);
});

router.get('/:id/dashboard', (req: Request, res: Response) => {
  const data = getOrganizerDashboard(req.params.id);
  if (!data) return res.status(404).json({ error: 'Organizer not found' });
  res.json(data);
});

router.get('/:id/events', (req: Request, res: Response) => {
  res.json(getEvents({ organizer_id: req.params.id }));
});

export default router;
