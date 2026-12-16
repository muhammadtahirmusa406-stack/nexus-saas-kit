#!/usr/bin/env node
/**
 * Nexus SaaS Kit v2.1.0 — Versioned Modular Project Assembler & Upgrader
 * Usage:
 *   node create-nexus-app.cjs <target-project-path>
 *   node create-nexus-app.cjs <target-project-path> --tier1
 *   node create-nexus-app.cjs <target-project-path> --modules=01,02,03,08,15,16,17
 *   node create-nexus-app.cjs <target-project-path> --all
 *   node create-nexus-app.cjs <target-project-path> --status
 *   node create-nexus-app.cjs <target-project-path> --upgrade
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const KIT_ROOT = __dirname;
const KIT_VERSION = "2.1.0";

const MODULES = [
  { code: "01", tier: 1, version: "1.4.0", dir: "01-auth-rbac-core", label: "Auth Middleware, RBAC Guards (withRole) & Formatters" },
  { code: "02", tier: 1, version: "1.2.0", dir: "02-design-system-ui", label: "Global ToastProvider, Tokenized UI Primitives & Accessibility" },
  { code: "03", tier: 1, version: "1.1.0", dir: "03-mobile-pwa-navigation", label: "Mobile Gesture & 3-Button Back Navigation Hooks" },
  { code: "04", tier: 1, version: "1.1.0", dir: "04-multi-tenant-workspaces", label: "Multi-Tenant Organization & Branch Scoping Helpers" },
  { code: "05", tier: 2, version: "1.1.0", dir: "05-progressive-step-wizard", label: "Progressive Multi-Step Configurator & Onboarding Wizard" },
  { code: "06", tier: 2, version: "1.1.0", dir: "06-media-card-deck-gallery", label: "Layered Preview Stack Cards & Radial Bloom Gallery" },
  { code: "07", tier: 2, version: "1.1.0", dir: "07-partner-marketplace-portal", label: "Multi-Track Partner/Vendor Portal & Bulk Catalog Manager" },
  { code: "08", tier: 1, version: "2.1.0", dir: "08-payments-escrow-payouts", label: "Multi-Gateway Payments, Idempotent Webhook & Escrow Ledger" },
  { code: "09", tier: 2, version: "1.1.0", dir: "09-split-billing-receipt-ocr", label: "Split Deposit Checkout & OCR Bank Receipt Verification" },
  { code: "10", tier: 2, version: "1.1.0", dir: "10-custom-quotes-negotiation", label: "RFQ Intake, Itemized Quote Builder & Counter-Offer Desk" },
  { code: "11", tier: 1, version: "1.1.0", dir: "11-public-status-tracker", label: "No-Login Public Reference/Phone Order & Milestone Tracker" },
  { code: "12", tier: 2, version: "1.2.0", dir: "12-custody-handover-batch-ops", label: "QR + PIN Handover Verification & Compressed Storage Upload" },
  { code: "13", tier: 1, version: "1.0.0", dir: "13-notifications-email-hub", label: "Transactional Email Dispatcher & In-App Notification Bell" },
  { code: "14", tier: 1, version: "1.0.0", dir: "14-admin-analytics-ops", label: "Admin KPI Overview & Immutable Audit Trail" },
  { code: "15", tier: 1, version: "1.0.0", dir: "15-observability-error-tracking", label: "PII-Scrubbing JSON Logger, Exception Reporter & Health Endpoints" },
  { code: "16", tier: 2, version: "1.0.0", dir: "16-background-jobs", label: "Idempotent Async Job Queue, Exponential Backoff & DLQ" },
  { code: "17", tier: 2, version: "1.0.0", dir: "17-feature-flags", label: "Percentage Rollouts, User Targeting & SSR useFlag() Hook" },
];

function copyRecursive(srcDir, destDir, copiedFiles) {
  if (!fs.existsSync(srcDir)) return;
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath, copiedFiles);
    } else {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(srcPath, destPath);
      copiedFiles.push(path.relative(destDir, destPath));
    }
  }
}

function readManifest(targetDir) {
  const manifestPath = path.join(targetDir, "nexus-kit.manifest.json");
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch {
    return null;
  }
}

function normalizeInstalledMap(manifest) {
  if (!manifest) return {};
  if (Array.isArray(manifest.modules)) {
    const map = {};
    for (const dir of manifest.modules) map[dir] = "1.0.0";
    return map;
  }
  return manifest.modules && typeof manifest.modules === "object" ? { ...manifest.modules } : {};
}

async function promptSelection() {
  console.log(`\n=== Nexus SaaS Kit v${KIT_VERSION} — Modular Project Assembler (17 Modules) ===\n`);
  for (const m of MODULES) {
    console.log(`  [${m.code}] (Tier ${m.tier} • v${m.version}) ${m.dir.padEnd(32)} — ${m.label}`);
  }
  console.log("\nEnter comma-separated module numbers (e.g. 01,02,03,08), 'tier1', or 'all':");

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question("> ", (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const targetArg = args.find((a) => !a.startsWith("--"));

  if (!targetArg) {
    console.error("Usage: node create-nexus-app.cjs <target-project-directory> [--tier1 | --modules=01,02 | --all | --status | --upgrade]");
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), targetArg);
  const existingManifest = readManifest(targetDir);
  const installedMap = normalizeInstalledMap(existingManifest);

  // --status mode: inspect version drift
  if (args.includes("--status")) {
    if (!existingManifest) {
      console.log("No nexus-kit.manifest.json found in", targetDir);
      process.exit(0);
    }
    console.log(`\nProject Manifest (Kit v${existingManifest.kitVersion || "1.0.0"} -> Latest v${KIT_VERSION}):\n`);
    for (const [dir, installedVer] of Object.entries(installedMap)) {
      const latest = MODULES.find((m) => m.dir === dir);
      const status = !latest
        ? "custom/unknown"
        : latest.version === installedVer
        ? "up-to-date"
        : `update available (${installedVer} -> ${latest.version})`;
      console.log(`  - ${dir.padEnd(34)} v${installedVer} [${status}]`);
    }
    process.exit(0);
  }

  fs.mkdirSync(targetDir, { recursive: true });
  let selected = [];

  if (args.includes("--upgrade")) {
    if (!existingManifest) {
      console.error("Cannot --upgrade: no nexus-kit.manifest.json found in target directory.");
      process.exit(1);
    }
    selected = MODULES.filter((m) => installedMap[m.dir] && installedMap[m.dir] !== m.version);
    if (selected.length === 0) {
      console.log("All installed modules are already at the latest version!");
      process.exit(0);
    }
    console.log(`Upgrading ${selected.length} outdated module(s)...`);
  } else {
    let rawSelection = "";
    if (args.includes("--all")) {
      rawSelection = "all";
    } else if (args.includes("--tier1")) {
      rawSelection = "tier1";
    } else {
      const modFlag = args.find((a) => a.startsWith("--modules="));
      if (modFlag) {
        rawSelection = modFlag.split("=")[1] || "";
      } else {
        rawSelection = await promptSelection();
      }
    }

    const normalized = rawSelection.toLowerCase();
    selected =
      normalized === "all"
        ? MODULES
        : normalized === "tier1"
        ? MODULES.filter((m) => m.tier === 1)
        : MODULES.filter((m) =>
            rawSelection
              .split(",")
              .map((s) => s.trim().padStart(2, "0"))
              .includes(m.code)
          );
  }

  if (selected.length === 0) {
    console.error("No valid modules selected. Aborting.");
    process.exit(1);
  }

  for (const rootConfig of [".editorconfig", ".gitattributes", "AGENTS.md"]) {
    const srcCfg = path.join(KIT_ROOT, rootConfig);
    if (fs.existsSync(srcCfg)) {
      fs.copyFileSync(srcCfg, path.join(targetDir, rootConfig));
    }
  }

  // Copy CI/CD workflows & SQL merger
  copyRecursive(path.join(KIT_ROOT, ".github"), path.join(targetDir, ".github"), []);
  const mergerSrc = path.join(KIT_ROOT, "scripts/merge-migrations.cjs");
  if (fs.existsSync(mergerSrc)) {
    fs.mkdirSync(path.join(targetDir, "scripts"), { recursive: true });
    fs.copyFileSync(mergerSrc, path.join(targetDir, "scripts/merge-migrations.cjs"));
  }

  const copiedFiles = [];
  const nextModulesMap = { ...installedMap };
  for (const mod of selected) {
    const modPath = path.join(KIT_ROOT, mod.dir);
    copyRecursive(modPath, targetDir, copiedFiles);
    nextModulesMap[mod.dir] = mod.version;
    console.log(`  + Installed [${mod.code}] ${mod.dir} (v${mod.version})`);
  }

  const prevFiles = Array.isArray(existingManifest?.files) ? existingManifest.files : [];
  const allFiles = Array.from(new Set([...prevFiles, ...copiedFiles]));

  const manifest = {
    scaffoldedFrom: "nexus-saas-kit",
    kitVersion: KIT_VERSION,
    updatedAt: new Date().toISOString(),
    modules: nextModulesMap,
    files: allFiles,
  };
  fs.writeFileSync(
    path.join(targetDir, "nexus-kit.manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );

  console.log(`\nDone! Synced ${copiedFiles.length} file(s) across ${selected.length} module(s) into:`);
  console.log(`  ${targetDir}\n`);
}

main();
