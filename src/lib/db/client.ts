import fs from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";

let globalPool: Pool | null = null;
let initPromise: Promise<void> | null = null;

export function hasPostgres(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

export function getDataDir(): string {
  if (process.env.DATA_DIR && process.env.DATA_DIR.trim()) {
    return process.env.DATA_DIR.trim();
  }
  if (fs.existsSync("/app/data")) {
    return "/app/data";
  }
  return path.join(process.cwd(), "data");
}

export function getUploadsDir(): string {
  return path.join(getDataDir(), "uploads");
}

export function getPool(): Pool {
  if (!globalPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not configured.");
    }
    const useSsl =
      process.env.DATABASE_SSL === "true" ||
      process.env.DATABASE_SSL === "1" ||
      connectionString.includes("sslmode=require");

    globalPool = new Pool({
      connectionString,
      max: 12,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: useSsl ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalPool;
}

export async function pgQuery<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  const pool = getPool();
  return pool.query<T>(sql, params);
}

export async function pgTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export function setInitRunner(runner: () => Promise<void>): void {
  _initRunner = runner;
}

let _initRunner: (() => Promise<void>) | null = null;

export async function ensureDbReady(): Promise<void> {
  if (!initPromise && _initRunner) {
    initPromise = _initRunner().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  if (initPromise) {
    await initPromise;
  }
}

export function resetDbInitForTesting(): void {
  initPromise = null;
}

// ---------- Local JSON Store Helpers (Dev Fallback when DATABASE_URL unset) ----------

export async function readLocalStore<T>(fileName: string): Promise<T | null> {
  const filePath = path.join(/*turbopackIgnore: true*/ getDataDir(), fileName);
  try {
    const raw = await readFile(/*turbopackIgnore: true*/ filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function writeLocalStore<T>(
  fileName: string,
  data: T
): Promise<void> {
  const dir = getDataDir();
  const filePath = path.join(/*turbopackIgnore: true*/ dir, fileName);
  try {
    await mkdir(/*turbopackIgnore: true*/ dir, { recursive: true });
    await writeFile(
      /*turbopackIgnore: true*/ filePath,
      JSON.stringify(data, null, 2) + "\n",
      "utf8"
    );
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES") {
      throw new Error(
        "Read-only filesystem detected. Configure DATABASE_URL (PostgreSQL 18) and mount /app/data to enable live persistence."
      );
    }
    throw err;
  }
}
