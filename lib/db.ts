import "server-only";
import mysql from "mysql2/promise";

const globalForDb = globalThis as unknown as { pool?: mysql.Pool };

function createPool() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL } = process.env;
  if (!DB_HOST || !DB_USER || !DB_NAME) {
    throw new Error("Missing DB_HOST, DB_USER or DB_NAME. See .env.example");
  }
  return mysql.createPool({
    host: DB_HOST,
    port: Number(DB_PORT || 3306),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    ssl: DB_SSL === "true" ? { rejectUnauthorized: true } : undefined,
    connectionLimit: 5,
    decimalNumbers: true,
  });
}

// Created on first use and reused, so development reloads do not open new pools.
export function db() {
  return (globalForDb.pool ??= createPool());
}
