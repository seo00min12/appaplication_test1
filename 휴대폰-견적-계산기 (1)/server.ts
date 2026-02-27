import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import db from './server/db.js';
import { runCrawler } from './server/crawler.js';
import cron from 'node-cron';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Routes
  app.get('/api/plans/skt-internet', (req, res) => {
    const { q, category, sort } = req.query;
    let query = `SELECT id, name_ko, monthly_price_krw, speed_label_ko, category_ko FROM skt_internet_plans WHERE is_active = 1`;
    const params: any[] = [];

    if (q) {
      query += ` AND (name_ko LIKE ? OR speed_label_ko LIKE ?)`;
      params.push(`%${q}%`, `%${q}%`);
    }

    if (category && category !== '전체') {
      query += ` AND category_ko = ?`;
      params.push(category);
    }

    if (sort === 'price') {
      query += ` ORDER BY monthly_price_krw ASC`;
    } else {
      query += ` ORDER BY name_ko ASC`;
    }

    try {
      const plans = db.prepare(query).all(...params);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch plans' });
    }
  });

  app.get('/api/plans/skt-internet/categories', (req, res) => {
    try {
      const categories = db.prepare(`SELECT DISTINCT category_ko FROM skt_internet_plans WHERE is_active = 1 AND category_ko IS NOT NULL`).all();
      res.json(['전체', ...categories.map((c: any) => c.category_ko)]);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  });

  // Run crawler on startup
  runCrawler();

  // Schedule crawler to run daily at 04:00 Asia/Seoul
  // Node-cron uses server time, so we adjust if necessary. 
  // Assuming server time is UTC, 04:00 KST is 19:00 UTC (previous day)
  cron.schedule('0 19 * * *', () => {
    runCrawler();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
