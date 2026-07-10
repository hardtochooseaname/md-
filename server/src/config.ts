import path from "node:path";

export const APP_ROOT = process.cwd();
export const DATA_DIR = path.join(APP_ROOT, ".data");
export const DB_PATH = path.join(DATA_DIR, "app.db");
export const DEFAULT_PORT = Number(process.env.PORT ?? 3001);
export const HOST = process.env.HOST ?? "0.0.0.0";
