#!/usr/bin/env node
/**
 * Nexus SaaS Kit — Zero-Dependency Interactive Project Scaffolder
 * Usage:
 *   node create-nexus-app.cjs <target-project-path>
 *   node create-nexus-app.cjs C:\Users\HomePC\my-new-app --modules=01,02,03,08
 *   node create-nexus-app.cjs C:\Users\HomePC\my-new-app --all
 */

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const KIT_ROOT = __dirname;

const MODULES = [
  { code: "01", dir: "01-auth-rbac-core", label: "Auth, RBAC Guards (withRole) & Currency/Phone Formatters" },
  { code: "02", dir: "02-design-system-ui", label: "Global ToastProvider, Tokenized UI Primitives & Keyboard Manager" },
  { code: "03", dir: "03-mobile-pwa-navigation", label: "Mobile Gesture & 3-Button Back Navigation Hooks" },
  { code: "04", dir: "04-multi-tenant-workspaces", label: "Multi-Tenant Organization & Branch Scoping Helpers" },
  { code: "05", dir: "05-progressive-step-wizard", label: "Progressive Multi-Step Configurator & Onboarding Wizard" },
  { code: "06", dir: "06-media-card-deck-gallery", label: "Layered Preview Stack Cards & Radial Bloom Gallery" },
  { code: "07", dir: "07-partner-marketplace-portal", label: "Multi-Track Partner/Vendor Portal & Bulk Catalog Manager" },
  { code: "08", dir: "08-payments-escrow-payouts", label: "Paystack Escrow, NUBAN Verification & Scheduled Payouts" },
  { code: "09", dir: "09-split-billing-receipt-ocr", label: "Split Deposit Checkout & OCR Bank Receipt Verification" },
  { code: "10", dir: "10-custom-quotes-negotiation", label: "RFQ Intake, Itemized Quote Builder & Counter-Offer Desk" },
  { code: "11", dir: "11-public-status-tracker", label: "No-Login Public Reference/Phone Order & Milestone Tracker" },
  { code: "12", dir: "12-custody-handover-batch-ops", label: "QR + PIN Handover Verification, Batch Ops & Canvas Image Compression" },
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
  console.log("\n=== Nexus SaaS Kit — Modular Project Assembler ===\n");
  for (const m of MODULES) {
    console.log(`  [${m.code}] ${m.dir.padEnd(32)} — ${m.label}`);
  }
  console.log("\nEnter comma-separated module numbers (e.g. 01,02,03,08) or type 'all':");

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
    console.error("Usage: node create-nexus-app.cjs <target-project-directory> [--modules=01,02,03 | --all]");
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), targetArg);
  fs.mkdirSync(targetDir, { recursive: true });

  let rawSelection = "";
  if (args.includes("--all")) {
    rawSelection = "all";
  } else {
    const modFlag = args.find((a) => a.startsWith("--modules="));
    if (modFlag) {
      rawSelection = modFlag.split("=")[1] || "";
    } else {
      rawSelection = await promptSelection();
    }
  }

  const selected =
    rawSelection.toLowerCase() === "all"
      ? MODULES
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

  // Always copy root .editorconfig and .gitattributes if present
  for (const rootConfig of [".editorconfig", ".gitattributes", "AGENTS.md"]) {
    const srcCfg = path.join(KIT_ROOT, rootConfig);
    if (fs.existsSync(srcCfg)) {
      fs.copyFileSync(srcCfg, path.join(targetDir, rootConfig));
    }
  }

  const copiedFiles = [];
  for (const mod of selected) {
    const modPath = path.join(KIT_ROOT, mod.dir);
    copyRecursive(modPath, targetDir, copiedFiles);
    console.log(`  + Installed [${mod.code}] ${mod.dir}`);
  }

  // Write manifest inside target project so you always know which modules were installed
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
