#!/usr/bin/env node
/**
 * Concatenates all installed supabase/*.sql files in numerical order into supabase/combined_schema.sql
 * Usage: node scripts/merge-migrations.cjs
 */
const fs = require("fs");
const path = require("path");

const sqlDir = path.join(process.cwd(), "supabase");
if (!fs.existsSync(sqlDir)) {
  console.error("No ./supabase directory found in current project.");
  process.exit(1);
}

const files = fs
  .readdirSync(sqlDir)
  .filter((f) => f.endsWith(".sql") && f !== "combined_schema.sql")
  .sort();

if (files.length === 0) {
  console.log("No migration SQL files found.");
  process.exit(0);
}

const banner = `-- Combined Nexus SaaS Kit Schema\n-- Generated: ${new Date().toISOString()}\n-- Files: ${files.join(", ")}\n\n`;
const body = files
  .map((f) => `-- >>> BEGIN ${f}\n${fs.readFileSync(path.join(sqlDir, f), "utf8").trim()}\n-- <<< END ${f}\n`)
  .join("\n");

const outPath = path.join(sqlDir, "combined_schema.sql");
fs.writeFileSync(outPath, (banner + body).replace(/\r\n/g, "\n"), "utf8");
console.log(`Merged ${files.length} migration file(s) into ${outPath}`);
