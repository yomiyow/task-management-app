import pgPromise from 'pg-promise';
import dotenv from 'dotenv';

dotenv.config();

const pgp = pgPromise();

// set up postgre database connection
export const db = pgp({
  host: 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || '',
  user: process.env.DB_USER || '',
  password: process.env.DB_PASSWORD || '',
  max: 5
});