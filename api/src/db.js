import pg from 'pg';

const { Pool } = pg;

const useSsl = process.env.DATABASE_SSL === 'true';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  max: 10,
});

export const query = (text, params) => pool.query(text, params);

export async function migrate() {
  await query(`
    CREATE TABLE IF NOT EXISTS properties (
      id           SERIAL PRIMARY KEY,
      title        TEXT NOT NULL,
      operation    TEXT NOT NULL CHECK (operation IN ('alquiler','venta')),
      type         TEXT NOT NULL DEFAULT 'departamento',
      currency     TEXT NOT NULL DEFAULT 'ARS' CHECK (currency IN ('ARS','USD')),
      price        NUMERIC(14,2),
      zone         TEXT NOT NULL DEFAULT '',
      address      TEXT NOT NULL DEFAULT '',
      bedrooms     INTEGER,
      bathrooms    INTEGER,
      parking      INTEGER,
      area         INTEGER,
      description  TEXT NOT NULL DEFAULT '',
      features     TEXT[] NOT NULL DEFAULT '{}',
      status       TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
      featured     BOOLEAN NOT NULL DEFAULT FALSE,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS images (
      id           SERIAL PRIMARY KEY,
      property_id  INTEGER NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
      data         BYTEA NOT NULL,
      content_type TEXT NOT NULL DEFAULT 'image/webp',
      position     INTEGER NOT NULL DEFAULT 0,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS images_property_idx ON images(property_id, position);
    CREATE TABLE IF NOT EXISTS inquiries (
      id           SERIAL PRIMARY KEY,
      property_id  INTEGER REFERENCES properties(id) ON DELETE SET NULL,
      name         TEXT NOT NULL,
      phone        TEXT NOT NULL DEFAULT '',
      email        TEXT NOT NULL DEFAULT '',
      reason       TEXT NOT NULL DEFAULT '',
      message      TEXT NOT NULL DEFAULT '',
      read         BOOLEAN NOT NULL DEFAULT FALSE,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}
