import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getEventById, getBookingById, getBookingsByUserId, createBooking } from '../db';

const router = Router();
const FEE = 0.05;

function ticketCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'DSC-' + Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

router.post('/', (req: Request, res: Response) => {
  const { event_id, user_id, quantity, attendees, payment_method } = req.body;
  if (!event_id || !quantity || quantity < 1)
    return res.status(400).json({ error: 'event_id and quantity are required' });
  if (!payment_method)
    return res.status(400).json({ error: 'payment_method is required' });

  const event = getEventById(event_id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  if (event.available < quantity)
    return res.status(409).json({ error: `Only ${event.available} ticket(s) available` });

  const base_amount = event.price * quantity;
  const fee_amount = Math.round(base_amount * FEE);

  const booking = createBooking({
    id: uuidv4(), user_id, event_id, quantity,
    attendees: attendees || [],
    base_amount, fee_amount, total_amount: base_amount + fee_amount,
    payment_method, payment_status: 'confirmed',
    ticket_code: ticketCode(),
  });

  res.status(201).json({ ...booking, ...getBookingById(booking.id) });
});

router.get('/user/:userId', (req, res) => res.json(getBookingsByUserId(req.params.userId)));

router.get('/:id', (req: Request, res: Response) => {
  const b = getBookingById(req.params.id);
  if (!b) return res.status(404).json({ error: 'Booking not found' });
  res.json(b);
});

export default router;
