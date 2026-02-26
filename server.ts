import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';

const db = new Database('database.sqlite');

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS masters (
    id TEXT PRIMARY KEY,
    name TEXT,
    role TEXT,
    avatar TEXT,
    rating REAL,
    reviews INTEGER
  );

  CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    name TEXT,
    description TEXT,
    price INTEGER,
    duration INTEGER,
    category TEXT,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    serviceId TEXT,
    masterId TEXT,
    date TEXT,
    time TEXT,
    name TEXT,
    phone TEXT,
    status TEXT,
    price INTEGER,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed data if empty
const masterCount = db.prepare('SELECT COUNT(*) as count FROM masters').get() as { count: number };
if (masterCount.count === 0) {
  const insertMaster = db.prepare('INSERT INTO masters (id, name, role, avatar, rating, reviews) VALUES (?, ?, ?, ?, ?, ?)');
  insertMaster.run('m1', 'Анна', 'Топ-мастер маникюра', 'https://picsum.photos/seed/anna/200/200', 4.9, 124);
  insertMaster.run('m2', 'Елена', 'Косметолог', 'https://picsum.photos/seed/elena/200/200', 5.0, 89);
  insertMaster.run('m3', 'Мария', 'Мастер маникюра', 'https://picsum.photos/seed/maria/200/200', 4.8, 56);
  insertMaster.run('m4', 'София', 'Массажист', 'https://picsum.photos/seed/sofia/200/200', 4.9, 210);

  const insertService = db.prepare('INSERT INTO services (id, name, description, price, duration, category, image) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertService.run('s1', 'Аппаратный маникюр', 'Идеальная обработка кутикулы и формы ногтей без использования режущих инструментов. Включает легкий массаж рук с питательным кремом.', 2000, 60, 'manicure', 'https://picsum.photos/seed/manicure3/600/400');
  insertService.run('s2', 'Маникюр + Гель-лак', 'Комплексный уход с выравниванием ногтевой пластины и стойким покрытием премиум-класса. Держится до 4 недель.', 3500, 120, 'manicure', 'https://picsum.photos/seed/manicure4/600/400');
  insertService.run('s3', 'Педикюр Smart', 'Инновационный педикюр с использованием smart-дисков для идеальной гладкости стоп. Избавляет от трещин и натоптышей.', 4000, 90, 'pedicure', 'https://picsum.photos/seed/pedicure1/600/400');
  insertService.run('s4', 'УЗ Чистка лица', 'Глубокое очищение пор, удаление ороговевших клеток и улучшение цвета лица с помощью ультразвука. Безболезненно и эффективно.', 4500, 90, 'cosmetology', 'https://picsum.photos/seed/cosmo1/600/400');
  insertService.run('s5', 'Расслабляющий массаж', 'Снятие напряжения и стресса, улучшение кровообращения и общего самочувствия. Прорабатываются все зоны тела.', 3000, 60, 'massage', 'https://picsum.photos/seed/massage1/600/400');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/services', (req, res) => {
    const services = db.prepare('SELECT * FROM services').all();
    res.json(services);
  });

  app.get('/api/masters', (req, res) => {
    const masters = db.prepare('SELECT * FROM masters').all();
    res.json(masters);
  });

  app.get('/api/appointments', (req, res) => {
    const { phone } = req.query;
    let query = `
      SELECT a.*, 
             s.name as serviceName, s.category as serviceCategory, s.image as serviceImage,
             m.name as masterName, m.role as masterRole, m.avatar as masterAvatar
      FROM appointments a
      JOIN services s ON a.serviceId = s.id
      LEFT JOIN masters m ON a.masterId = m.id
      ORDER BY a.date DESC, a.time DESC
    `;
    let appointments;
    if (phone) {
      query = `
        SELECT a.*, 
               s.name as serviceName, s.category as serviceCategory, s.image as serviceImage,
               m.name as masterName, m.role as masterRole, m.avatar as masterAvatar
        FROM appointments a
        JOIN services s ON a.serviceId = s.id
        LEFT JOIN masters m ON a.masterId = m.id
        WHERE a.phone = ?
        ORDER BY a.date DESC, a.time DESC
      `;
      appointments = db.prepare(query).all(phone);
    } else {
      appointments = db.prepare(query).all();
    }
    
    // Format response to match frontend types
    const formatted = appointments.map((apt: any) => ({
      id: apt.id.toString(),
      service: {
        id: apt.serviceId,
        name: apt.serviceName,
        category: apt.serviceCategory,
        image: apt.serviceImage
      },
      master: apt.masterId ? {
        id: apt.masterId,
        name: apt.masterName,
        role: apt.masterRole,
        avatar: apt.masterAvatar
      } : null,
      date: apt.date,
      time: apt.time,
      status: apt.status,
      price: apt.price
    }));
    
    res.json(formatted);
  });

  app.post('/api/appointments', (req, res) => {
    const { serviceId, masterId, date, time, name, phone, price } = req.body;
    
    const insert = db.prepare(`
      INSERT INTO appointments (serviceId, masterId, date, time, name, phone, status, price)
      VALUES (?, ?, ?, ?, ?, ?, 'upcoming', ?)
    `);
    
    const result = insert.run(serviceId, masterId, date, time, name, phone, price);
    res.json({ success: true, id: result.lastInsertRowid });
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
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
