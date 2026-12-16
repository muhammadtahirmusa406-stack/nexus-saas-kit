#!/usr/bin/env node
/**
 * Nexus SaaS Kit — Zero-Dependency Interactive Project Scaffolder
 * Usage:
 *   node create-nexus-app.cjs <target-project-path>
 *   node create-nexus-app.cjs C:\Users\HomePC\my-new-app --tier1
 *   node create-nexus-app.cjs C:\Users\HomePC\my-new-app --modules=01,02,03,08,13,14
 *   node create-nexus-app.cjs C:\Users\HomePC\my-new-app --all
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const KIT_ROOT = __dirname;

const MODULES = [
  { code: "01", tier: 1, dir: "01-auth-rbac-core", label: "Auth Middleware, RBAC Guards (withRole) & Formatters" },
  { code: "02", tier: 1, dir: "02-design-system-ui", label: "Global ToastProvider, Tokenized UI Primitives & Accessibility" },
  { code: "03", tier: 1, dir: "03-mobile-pwa-navigation", label: "Mobile Gesture & 3-Button Back Navigation Hooks" },
  { code: "04", tier: 1, dir: "04-multi-tenant-workspaces", label: "Multi-Tenant Organization & Branch Scoping Helpers" },
  { code: "05", tier: 2, dir: "05-progressive-step-wizard", label: "Progressive Multi-Step Configurator & Onboarding Wizard" },
  { code: "06", tier: 2, dir: "06-media-card-deck-gallery", label: "Layered Preview Stack Cards & Radial Bloom Gallery" },
  { code: "07", tier: 2, dir: "07-partner-marketplace-portal", label: "Multi-Track Partner/Vendor Portal & Bulk Catalog Manager" },
  { code: "08", tier: 1, dir: "08-payments-escrow-payouts", label: "Multi-Gateway Payments, Idempotent Webhook & Escrow Ledger" },
  { code: "09", tier: 2, dir: "09-split-billing-receipt-ocr", label: "Split Deposit Checkout & OCR Bank Receipt Verification" },
  { code: "10", tier: 2, dir: "10-custom-quotes-negotiation", label: "RFQ Intake, Itemized Quote Builder & Counter-Offer Desk" },
  { code: "11", tier: 1, dir: "11-public-status-tracker", label: "No-Login Public Reference/Phone Order & Milestone Tracker" },
  { code: "12", tier: 2, dir: "12-custody-handover-batch-ops", label: "QR + PIN Handover Verification & Compressed Storage Upload" },
  { code: "13", tier: 1, dir: "13-notifications-email-hub", label: "Transactional Email Dispatcher & In-App Notification Bell" },
  { code: "14", tier: 1, dir: "14-admin-analytics-ops", label: "Admin KPI Overview & Immutable Audit Trail" },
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

async function promptSelection() {
  console.log("\n=== Nexus SaaS Kit — Modular Project Assembler (14 Modules) ===\n");
  for (const m of MODULES) {
    console.log(`  [${m.code}] (Tier ${m.tier}) ${m.dir.padEnd(32)} — ${m.label}`);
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
    console.error("Usage: node create-nexus-app.cjs <target-project-directory> [--tier1 | --modules=01,02,03 | --all]");
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), targetArg);
  fs.mkdirSync(targetDir, { recursive: true });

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
  const selected =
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

  // Copy SQL migration merger helper
  const mergerSrc = path.join(KIT_ROOT, "scripts/merge-migrations.cjs");
  if (fs.existsSync(mergerSrc)) {
    fs.mkdirSync(path.join(targetDir, "scripts"), { recursive: true });
    fs.copyFileSync(mergerSrc, path.join(targetDir, "scripts/merge-migrations.cjs"));
  }

  const copiedFiles = [];
  for (const mod of selected) {
    const modPath = path.join(KIT_ROOT, mod.dir);
    copyRecursive(modPath, targetDir, copiedFiles);
    console.log(`  + Installed [${mod.code}] ${mod.dir}`);
  }

  const manifest = {
    scaffoldedFrom: "nexus-saas-kit",
    installedAt: new Date().toISOString(),
    modules: selected.map((m) => m.dir),
    files: copiedFiles,
  };
  fs.writeFileSync(
    path.join(targetDir, "nexus-kit.manifest.json"),
    JSON.stringify(manifest, null, 2) + "\n",
    "utf8"
  );

  console.log(`\nDone! Copied ${copiedFiles.length} files from ${selected.length} module(s) into:`);
  console.log(`  ${targetDir}\n`);
}

main();
