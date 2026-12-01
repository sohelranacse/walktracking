import * as SQLite from 'expo-sqlite';

const MAX_QUEUE_ROWS = 20000;
let dbPromise = null;

async function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('tracker_queue.db');
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS points_queue (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id INTEGER NOT NULL,
          lat REAL NOT NULL,
          lng REAL NOT NULL,
          accuracy REAL,
          speed REAL,
          time TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function enqueuePoint({ session_id, lat, lng, accuracy, speed, time }) {
  const db = await getDb();
  await db.runAsync(
    'INSERT INTO points_queue (session_id, lat, lng, accuracy, speed, time) VALUES (?, ?, ?, ?, ?, ?)',
    [session_id, lat, lng, accuracy ?? null, speed ?? null, time]
  );

  // Enforce 20,000 row cap by dropping oldest rows
  const countRow = await db.getFirstAsync('SELECT COUNT(*) as cnt FROM points_queue');
  const cnt = countRow?.cnt ?? 0;
  if (cnt > MAX_QUEUE_ROWS) {
    const excess = cnt - MAX_QUEUE_ROWS;
    await db.runAsync(
      'DELETE FROM points_queue WHERE id IN (SELECT id FROM points_queue ORDER BY id ASC LIMIT ?)',
      [excess]
    );
  }
}

export async function getPendingCount() {
  const db = await getDb();
  const row = await db.getFirstAsync('SELECT COUNT(*) as cnt FROM points_queue');
  return row?.cnt ?? 0;
}

export async function getOldestBatch(limit = 500) {
  const db = await getDb();
  return db.getAllAsync('SELECT * FROM points_queue ORDER BY id ASC LIMIT ?', [limit]);
}

export async function deleteByIds(ids) {
  if (!ids || ids.length === 0) return;
  const db = await getDb();
  const placeholders = ids.map(() => '?').join(',');
  await db.runAsync(`DELETE FROM points_queue WHERE id IN (${placeholders})`, ids);
}
