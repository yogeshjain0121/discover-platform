import { Router, Request, Response } from 'express';
import { getEvents, getEventById, getCategories, getZones, createEvent, updateEvent } from '../db';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const filters: Record<string, string> = {};
  for (const k of ['city','zone','category','date','organizer_id','search']) {
    if (req.query[k]) filters[k] = req.query[k] as string;
  }
  res.json(getEvents(filters));
});

router.get('/categories', (_req, res) => res.json(getCategories()));
router.get('/zones', (req, res) => res.json(getZones(req.query.city as string)));

router.get('/:id', (req: Request, res: Response) => {
  const e = getEventById(req.params.id);
  if (!e) return res.status(404).json({ error: 'Event not found' });
  res.json(e);
});

router.post('/', (req: Request, res: Response) => {
  const { title, category, date, time, venue, zone } = req.body;
  if (!title || !category || !date || !time || !venue || !zone)
    return res.status(400).json({ error: 'Missing required fields: title, category, date, time, venue, zone' });
  const event = createEvent({
    ...req.body,
    price: Number(req.body.price) || 0,
    capacity: Number(req.body.capacity) || 100,
    tags: req.body.tags || [],
  });
  res.status(201).json(event);
});

router.put('/:id', (req: Request, res: Response) => {
  const updated = updateEvent(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Event not found' });
  res.json(updated);
});

export default router;
