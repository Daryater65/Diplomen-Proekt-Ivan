import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db: Database<sqlite3.Database, sqlite3.Statement>;

export async function initDb() {
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }

    db = await open({
        filename: path.join(dataDir, 'database.sqlite'),
        driver: sqlite3.Database
    });

    // Активиране на WAL режим
    await db.exec('PRAGMA journal_mode=WAL;');

    const schemaPath = path.join(__dirname, 'schema.sql');
    const seedPath = path.join(__dirname, 'seed.sql');

    const schema = fs.readFileSync(schemaPath, 'utf8');
    await db.exec(schema);

    // Засяваме само ако таблицата users е празна (проста проверка)
    const userCount = await db.get('SELECT COUNT(*) as count FROM users');
    if (userCount.count === 0) {
        console.log('Засяване на базата данни...');
        const seed = fs.readFileSync(seedPath, 'utf8');
        await db.exec(seed);
    }

    return db;
}

export { db };
