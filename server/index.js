import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
// Task 5: request logger. Prints one line per request, after the response is sent.
function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
}

app.use(requestLogger);
app.use(express.json());

let events = [
  {
    id: 1,
    title: 'Welcome party for Erasmus students',
    description: 'Meet the other exchange students, eat pizza and get your welcome pack.',
    date: '2026-10-15T18:00',
    location: 'Main hall, building A',
    capacity: 120,
  },
  {
    id: 2,
    title: 'Hackathon: apps for the city',
    description: 'Build an app that makes life in Kraków easier. Teams of 3 to 5, prizes for the top three.',
    date: '2026-11-07T09:00',
    location: 'Lab 204',
    capacity: 40,
  },
  {
    id: 3,
    title: 'Board game night',
    description: 'Bring your favourite game or learn a new one. Beginners welcome.',
    date: '2026-10-22T19:00',
    location: 'Student club',
    capacity: 30,
  },

    {
    id: 4,
    title: 'Erasmus orientation day',
    description: 'Campus tour, student cards and everything you need for your first week.',
    date: '2026-10-01T10:00',
    location: 'Aula, building B',
    capacity: 200,
  },
  {
    id: 5,
    title: 'Pierogi workshop',
    description: 'Learn to make Polish dumplings and eat what you cook.',
    date: '2026-12-02T17:00',
    location: 'Student kitchen, dorm 3',
    capacity: 20,
  },
  {
    id: 6,
    title: 'Trip to the Wieliczka Salt Mine',
    description: 'Bus leaves from the main gate. Bring your student card for the discount.',
    date: '2026-12-13T08:30',
    location: 'Main gate',
    capacity: 50,
  },
  {
    id: 7,
    title: 'Christmas market walk',
    description: '',
    date: '2026-12-18T16:00',
    location: 'Main Square (Rynek)',
    capacity: 25,
  },


];
let nextId = 8;

// Task 3: stricter validation. Returns the first problem found, or null.
function validateEvent(body) {
  if (!body || typeof body !== 'object') {
    return 'request body must be a JSON object (did you send Content-Type: application/json?)';
  }
  if (typeof body.title !== 'string' || body.title.trim().length < 3) {
    return 'title must have at least 3 characters';
  }
  if (body.title.trim().length > 120) {
    return 'title must have at most 120 characters';
  }
  if (typeof body.date !== 'string' || Number.isNaN(Date.parse(body.date))) {
    return 'date must be a valid date, e.g. 2026-10-15T18:00';
  }
  if (new Date(body.date) <= new Date()) {
    return 'date must be in the future';
  }
  if (!Number.isInteger(body.capacity) || body.capacity < 1) {
    return 'capacity must be a whole number greater than 0';
  }
  if (body.location !== undefined && (typeof body.location !== 'string' || body.location.length > 100)) {
    return 'location must be a text of at most 100 characters';
  }
    if (body.description !== undefined && (typeof body.description !== 'string' || body.description.length > 500)) {
    return 'description must be a text of at most 500 characters';
  }
  return null;
}

function toEvent(id, body) {
  return {
    id,
    title: body.title.trim(),
    description: body.description ?? '',
    date: body.date,
    location: body.location ?? '',
    capacity: body.capacity,
  };
}

// Task 2: statistics about all events
app.get('/api/stats', (req, res) => {
  const now = new Date();
  const totalCapacity = events.reduce((sum, e) => sum + e.capacity, 0);

  // One pass over the list: keep the earliest event that is still in the future
  let next = null;
  for (const e of events) {
    const date = new Date(e.date);
    if (date > now && (next === null || date < new Date(next.date))) {
      next = e;
    }
  }

  res.json({
    count: events.length,
    totalCapacity,
    nextEvent: next ? { id: next.id, title: next.title, date: next.date } : null,
  });
});

// Task 4: ?q= (search), ?from= (date filter) and ?sort= (date or title)
app.get('/api/events', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  const from = req.query.from;
  const sort = req.query.sort ?? 'date';

  // 1. Check the parameters first: a bad parameter is the client's mistake -> 400
  let fromDate = null;
  if (from !== undefined) {
    // "2026-11-01" -> "2026-11-01T00:00": midnight in local time, like the event dates
    fromDate = new Date(/^\d{4}-\d{2}-\d{2}$/.test(from) ? `${from}T00:00` : String(from));
    if (Number.isNaN(fromDate.getTime())) {
      return res.status(400).json({ error: 'from must be a valid date, e.g. 2026-11-01' });
    }
  }
  if (sort !== 'date' && sort !== 'title') {
    return res.status(400).json({ error: 'sort must be "date" or "title"' });
  }

  // 2. Filter by title, 3. filter by date, 4. sort what is left
  let result = events.filter((e) => e.title.toLowerCase().includes(q));
  if (fromDate) {
    result = result.filter((e) => new Date(e.date) >= fromDate);
  }
  if (sort === 'title') {
    result.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    result.sort((a, b) => a.date.localeCompare(b.date));
  }
  res.json(result);
});

app.get('/api/events/:id', (req, res) => {
  const event = events.find((e) => e.id === Number(req.params.id));
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  res.json(event);
});

app.post('/api/events', (req, res) => {
  const error = validateEvent(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  const event = toEvent(nextId++, req.body);
  events.push(event);
  res.status(201).json(event);
});

app.put('/api/events/:id', (req, res) => {
  const index = events.findIndex((e) => e.id === Number(req.params.id));
  if (index === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  const error = validateEvent(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  events[index] = toEvent(events[index].id, req.body);
  res.json(events[index]);
});

app.delete('/api/events/:id', (req, res) => {
  const before = events.length;
  events = events.filter((e) => e.id !== Number(req.params.id));
  if (events.length === before) {
    return res.status(404).json({ error: 'Event not found' });
  }
  res.status(204).end();
});

app.listen(3000, () => {
  console.log('API running on http://localhost:3000');
});