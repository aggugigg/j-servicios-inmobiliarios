import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import sharp from 'sharp';

import { query, migrate } from './db.js';
import { adminConfigured, checkCredentials, requireAdmin, signToken } from './auth.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, cb) {
      // Sin Origin (curl, server-side fetch) o un origen permitido.
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) return cb(null, true);
      cb(null, false);
    },
  }),
);
app.use(express.json({ limit: '200kb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 20 },
});

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// ---------- helpers ----------
const OPERATIONS = ['alquiler', 'venta'];
const CURRENCIES = ['ARS', 'USD'];
const STATUSES = ['draft', 'published'];

const toInt = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const toNum = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

function parseProperty(body) {
  const errors = [];
  const title = String(body.title || '').trim();
  if (!title) errors.push('El título es obligatorio');
  const operation = String(body.operation || '').toLowerCase();
  if (!OPERATIONS.includes(operation)) errors.push('Operación inválida');
  const currency = String(body.currency || 'ARS').toUpperCase();
  if (!CURRENCIES.includes(currency)) errors.push('Moneda inválida');
  const status = String(body.status || 'draft');
  if (!STATUSES.includes(status)) errors.push('Estado inválido');
  const features = Array.isArray(body.features)
    ? body.features.map((f) => String(f).trim()).filter(Boolean).slice(0, 40)
    : [];
  return {
    errors,
    value: {
      title: title.slice(0, 200),
      operation,
      type: String(body.type || 'departamento').toLowerCase().slice(0, 40),
      currency,
      price: toNum(body.price),
      zone: String(body.zone || '').trim().slice(0, 120),
      address: String(body.address || '').trim().slice(0, 200),
      bedrooms: toInt(body.bedrooms),
      bathrooms: toInt(body.bathrooms),
      parking: toInt(body.parking),
      area: toInt(body.area),
      description: String(body.description || '').slice(0, 10000),
      features,
      status,
      featured: Boolean(body.featured),
    },
  };
}

// Devuelve las propiedades con la imagen de portada y la cantidad de fotos.
const PROPERTY_SELECT = `
  SELECT p.*,
    (SELECT i.id FROM images i WHERE i.property_id = p.id ORDER BY i.position, i.id LIMIT 1) AS cover_id,
    (SELECT COUNT(*)::int FROM images i WHERE i.property_id = p.id) AS image_count
  FROM properties p
`;

const serialize = (row) => ({
  id: row.id,
  title: row.title,
  operation: row.operation,
  type: row.type,
  currency: row.currency,
  price: row.price === null ? null : Number(row.price),
  zone: row.zone,
  address: row.address,
  bedrooms: row.bedrooms,
  bathrooms: row.bathrooms,
  parking: row.parking,
  area: row.area,
  description: row.description,
  features: row.features,
  status: row.status,
  featured: row.featured,
  coverId: row.cover_id ?? null,
  imageCount: row.image_count ?? 0,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

async function withImages(property) {
  const { rows } = await query('SELECT id FROM images WHERE property_id = $1 ORDER BY position, id', [property.id]);
  return { ...property, images: rows.map((r) => r.id) };
}

// ---------- salud ----------
app.get('/health', wrap(async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
}));

// ---------- público ----------
app.get('/api/properties', wrap(async (req, res) => {
  const where = ["p.status = 'published'"];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replace('$$', `$${params.length}`));
  };
  const { operation, type, zone, bedrooms, q, featured } = req.query;
  if (OPERATIONS.includes(operation)) add('p.operation = $$', operation);
  if (type) add('p.type = $$', String(type).toLowerCase());
  if (zone) add('p.zone ILIKE $$', `%${String(zone).slice(0, 80)}%`);
  if (toInt(bedrooms) !== null) add('p.bedrooms >= $$', toInt(bedrooms));
  if (q) {
    params.push(`%${String(q).slice(0, 80)}%`);
    const n = params.length;
    where.push(`(p.title ILIKE $${n} OR p.zone ILIKE $${n} OR p.description ILIKE $${n})`);
  }
  if (featured === 'true') where.push('p.featured = TRUE');
  const { rows } = await query(
    `${PROPERTY_SELECT} WHERE ${where.join(' AND ')} ORDER BY p.featured DESC, p.created_at DESC LIMIT 100`,
    params,
  );
  res.json(rows.map(serialize));
}));

app.get('/api/zones', wrap(async (_req, res) => {
  const { rows } = await query("SELECT DISTINCT zone FROM properties WHERE status = 'published' AND zone <> '' ORDER BY zone");
  res.json(rows.map((r) => r.zone));
}));

app.get('/api/properties/:id', wrap(async (req, res) => {
  const id = toInt(req.params.id);
  if (id === null) return res.status(404).json({ error: 'No encontrada' });
  const { rows } = await query(`${PROPERTY_SELECT} WHERE p.id = $1 AND p.status = 'published'`, [id]);
  if (!rows[0]) return res.status(404).json({ error: 'No encontrada' });
  res.json(await withImages(serialize(rows[0])));
}));

app.get('/api/images/:id', wrap(async (req, res) => {
  const id = toInt(req.params.id);
  if (id === null) return res.status(404).end();
  const { rows } = await query('SELECT data, content_type FROM images WHERE id = $1', [id]);
  if (!rows[0]) return res.status(404).end();
  res.set('Content-Type', rows[0].content_type);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(rows[0].data);
}));

const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });

app.post('/api/contact', contactLimiter, wrap(async (req, res) => {
  const b = req.body || {};
  // Campo trampa: los bots lo completan, las personas no lo ven.
  if (b.website) return res.status(201).json({ ok: true });
  const name = String(b.name || '').trim().slice(0, 120);
  const phone = String(b.phone || '').trim().slice(0, 60);
  const email = String(b.email || '').trim().slice(0, 160);
  const message = String(b.message || '').trim().slice(0, 4000);
  if (!name || (!phone && !email)) {
    return res.status(400).json({ error: 'Indicá tu nombre y un teléfono o correo de contacto' });
  }
  await query(
    'INSERT INTO inquiries (property_id, name, phone, email, reason, message) VALUES ($1,$2,$3,$4,$5,$6)',
    [toInt(b.propertyId), name, phone, email, String(b.reason || '').slice(0, 120), message],
  );
  res.status(201).json({ ok: true });
}));

// ---------- autenticación ----------
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false });

app.post('/api/auth/login', loginLimiter, (req, res) => {
  if (!adminConfigured()) return res.status(503).json({ error: 'El acceso de administración no está configurado' });
  const { user, password } = req.body || {};
  if (!checkCredentials(user ?? '', password ?? '')) {
    return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
  }
  res.json({ token: signToken() });
});

// ---------- administración ----------
const admin = express.Router();
admin.use(requireAdmin);

admin.get('/properties', wrap(async (_req, res) => {
  const { rows } = await query(`${PROPERTY_SELECT} ORDER BY p.created_at DESC`);
  res.json(rows.map(serialize));
}));

admin.get('/properties/:id', wrap(async (req, res) => {
  const id = toInt(req.params.id);
  const { rows } = await query(`${PROPERTY_SELECT} WHERE p.id = $1`, [id]);
  if (!rows[0]) return res.status(404).json({ error: 'No encontrada' });
  res.json(await withImages(serialize(rows[0])));
}));

const COLS = ['title', 'operation', 'type', 'currency', 'price', 'zone', 'address', 'bedrooms', 'bathrooms', 'parking', 'area', 'description', 'features', 'status', 'featured'];

admin.post('/properties', wrap(async (req, res) => {
  const { errors, value } = parseProperty(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors.join('. ') });
  const { rows } = await query(
    `INSERT INTO properties (${COLS.join(',')}) VALUES (${COLS.map((_, i) => `$${i + 1}`).join(',')}) RETURNING id`,
    COLS.map((c) => value[c]),
  );
  res.status(201).json({ id: rows[0].id });
}));

admin.put('/properties/:id', wrap(async (req, res) => {
  const id = toInt(req.params.id);
  const { errors, value } = parseProperty(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors.join('. ') });
  const sets = COLS.map((c, i) => `${c} = $${i + 1}`).join(', ');
  const { rowCount } = await query(
    `UPDATE properties SET ${sets}, updated_at = now() WHERE id = $${COLS.length + 1}`,
    [...COLS.map((c) => value[c]), id],
  );
  if (!rowCount) return res.status(404).json({ error: 'No encontrada' });
  res.json({ ok: true });
}));

admin.delete('/properties/:id', wrap(async (req, res) => {
  const { rowCount } = await query('DELETE FROM properties WHERE id = $1', [toInt(req.params.id)]);
  if (!rowCount) return res.status(404).json({ error: 'No encontrada' });
  res.json({ ok: true });
}));

admin.post('/properties/:id/images', upload.array('images', 20), wrap(async (req, res) => {
  const id = toInt(req.params.id);
  const exists = await query('SELECT 1 FROM properties WHERE id = $1', [id]);
  if (!exists.rowCount) return res.status(404).json({ error: 'No encontrada' });
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: 'No se recibieron fotos' });

  const { rows: posRows } = await query('SELECT COALESCE(MAX(position), -1) + 1 AS next FROM images WHERE property_id = $1', [id]);
  let position = posRows[0].next;
  const created = [];
  for (const file of files) {
    let data;
    try {
      // Se redimensiona y comprime: las fotos de celular pesan varios MB.
      data = await sharp(file.buffer).rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    } catch {
      return res.status(400).json({ error: `El archivo "${file.originalname}" no es una imagen válida` });
    }
    const { rows } = await query(
      'INSERT INTO images (property_id, data, content_type, position) VALUES ($1,$2,$3,$4) RETURNING id',
      [id, data, 'image/webp', position++],
    );
    created.push(rows[0].id);
  }
  res.status(201).json({ images: created });
}));

admin.delete('/images/:imageId', wrap(async (req, res) => {
  await query('DELETE FROM images WHERE id = $1', [toInt(req.params.imageId)]);
  res.json({ ok: true });
}));

// Define el orden de las fotos (la primera es la portada).
admin.put('/properties/:id/images/order', wrap(async (req, res) => {
  const id = toInt(req.params.id);
  const order = Array.isArray(req.body?.order) ? req.body.order.map(toInt).filter((n) => n !== null) : [];
  for (let i = 0; i < order.length; i++) {
    await query('UPDATE images SET position = $1 WHERE id = $2 AND property_id = $3', [i, order[i], id]);
  }
  res.json({ ok: true });
}));

admin.get('/inquiries', wrap(async (_req, res) => {
  const { rows } = await query(
    `SELECT q.*, p.title AS property_title FROM inquiries q LEFT JOIN properties p ON p.id = q.property_id ORDER BY q.created_at DESC LIMIT 200`,
  );
  res.json(rows.map((r) => ({
    id: r.id, name: r.name, phone: r.phone, email: r.email, reason: r.reason, message: r.message,
    read: r.read, createdAt: r.created_at, propertyId: r.property_id, propertyTitle: r.property_title,
  })));
}));

admin.put('/inquiries/:id/read', wrap(async (req, res) => {
  await query('UPDATE inquiries SET read = TRUE WHERE id = $1', [toInt(req.params.id)]);
  res.json({ ok: true });
}));

admin.delete('/inquiries/:id', wrap(async (req, res) => {
  await query('DELETE FROM inquiries WHERE id = $1', [toInt(req.params.id)]);
  res.json({ ok: true });
}));

app.use('/api/admin', admin);

app.use((_req, res) => res.status(404).json({ error: 'No encontrado' }));
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: 'No se pudieron subir las fotos (máx. 20 por vez, 15 MB cada una)' });
  console.error(err);
  res.status(500).json({ error: 'Error interno' });
});

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('Falta DATABASE_URL');
  await migrate();
  if (!adminConfigured()) console.warn('ADMIN_PASSWORD no está definido: el login de administración queda deshabilitado.');
  app.listen(PORT, () => console.log(`API escuchando en :${PORT}`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
