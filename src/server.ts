import 'dotenv/config';
import express from 'express';
import { eq } from 'drizzle-orm';
import { db } from './db/index.js';
import { users } from './db/schema.js';

const app = express();
app.use(express.json());

app.get('/', (_req, res) => {
  res.send('Drizzle + Supabase is running');
});

app.post('/users', async (req, res) => {
  try {
    const { name, email, password } = req.body as { name: string; email: string; password: string };
    const result = await db.insert(users).values({ name, email, password }).returning();
    res.status(201).json(result[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create user' });
  }
});

app.get('/users', async (_req, res) => {
  try {
    const result = await db.select().from(users);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

app.get('/users/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await db.select().from(users).where(eq(users.id, id));
    if (result.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(result[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch user' });
  }
});

app.put('/users/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, email, password } = req.body as { name: string; email: string; password: string };
    const result = await db.update(users).set({ name, email, password }).where(eq(users.id, id)).returning();
    if (result.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(result[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update user' });
  }
});

app.delete('/users/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    if (result.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted', user: result[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
