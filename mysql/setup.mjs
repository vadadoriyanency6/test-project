// Creates the database (if missing) and runs every .sql file in this folder, in order.
import { readdir, readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL } = process.env;
if (!/^\w+$/.test(DB_NAME ?? "")) throw new Error("Set DB_NAME (letters, numbers, _) in .env.local");

const connection = await mysql.createConnection({
  host: DB_HOST,
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  ssl: DB_SSL === "true" ? { rejectUnauthorized: true } : undefined,
  multipleStatements: true,
});

await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4`);
await connection.query(`USE \`${DB_NAME}\``);
const folder = new URL(".", import.meta.url);
for (const file of (await readdir(folder)).filter((f) => f.endsWith(".sql")).sort()) {
  try {
    await connection.query(await readFile(new URL(file, folder), "utf8"));
    console.log("applied", file);
  } catch (error) {
    // Every file runs on each setup, so a column that is already there is fine.
    if (error.code !== "ER_DUP_FIELDNAME") throw error;
    console.log("already applied", file);
  }
}
await connection.end();
