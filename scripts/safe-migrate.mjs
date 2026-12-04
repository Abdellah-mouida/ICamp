import { execSync } from "node:child_process";

const shouldMigrate =
  process.env.VERCEL === "1" || process.env.RUN_MIGRATIONS === "true";

if (!shouldMigrate) {
  console.log("[safe-migrate] Skipping prisma migrate deploy (not a Vercel/deploy build).");
  process.exit(0);
}

const hasDbUrl = Boolean(
  (process.env.DIRECT_URL && process.env.DIRECT_URL.trim().length > 0) ||
    (process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0),
);

if (!hasDbUrl) {
  console.warn(
    "[safe-migrate] Warning: Neither DIRECT_URL nor DATABASE_URL is set. Skipping prisma migrate deploy.",
  );
  process.exit(0);
}

console.log("[safe-migrate] Running prisma migrate deploy...");
execSync("npx prisma migrate deploy", { stdio: "inherit" });
console.log("[safe-migrate] Database migrations are up to date.");
