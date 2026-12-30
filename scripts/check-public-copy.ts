#!/usr/bin/env node

// SPDX-FileCopyrightText: 2026 Xquik Contributors
// SPDX-License-Identifier: MIT

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { MPP_PRICE_PATTERN, RESTRICTED_BILLING_PATTERNS } from "./public-copy-rules.ts";

const defaultRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const { values } = parseArgs({
  options: {
    root: { default: defaultRoot, type: "string" },
  },
});
const root = values.root;
const scannedExtensions = new Set([".cjs", ".js", ".json", ".jsx", ".md", ".mjs", ".ts", ".tsx", ".yaml", ".yml"]);
const ignoredFiles = new Set(["scripts/check-public-copy.ts"]);
const publicResultPriceFiles = new Set([
  "README.md",
  "context7.json",
  "openclaw.plugin.json",
  "package.json",
]);
const PUBLIC_RESULT_PRICE_PATTERN = /(?<![\d,.-])\$0\.00015 per result\b(?![/-])/gu;
const APPROVED_README_CREDIT_PHRASES: readonly RegExp[] = [
  /(?<![\d,.-])The minimum top-up is USD 10 for 66,666 credits\b(?![/-])/gu,
  /(?<![\d,.-])\*\*Starter plan\.\*\* USD 20 per month for 140,000 credits\b(?![/-])/gu,
  /(?<![\d,.-])\*\*Pro plan\.\*\* USD 99 per month for 770,000 credits\b(?![/-])/gu,
  /(?<![\d,.-])\*\*Business plan\.\*\* USD 199 per month for 1,670,000 credits\b(?![/-])/gu,
  /(?<![\d,.-])\*\*Public reads\.\*\* 1 credit per delivered tweet, profile, reply, or follower\./gu,
  /(?<![\d,.-])Live trend reads cost 1 credit per request, however many trends they return\./gu,
  /(?<![\d,.-])X Articles cost 5 credits per call\b(?![/-])/gu,
  /(?<![\d,.-])AI analysis costs 2 credits per analyzed post\b(?![/-])/gu,
  /(?<![\d,.-])\*\*Tweets and replies\.\*\* 30 credits per text post or reply, plus 2 credits per started MB of attached media\b(?![/-])/gu,
  /(?<![\d,.-])\*\*DMs and standard writes\.\*\* 10 credits per completed DM, like, repost, bookmark, or follow\b(?![/-])/gu,
  /(?<![\d,.-])\*\*Active monitors\.\*\* 40 credits per active monitor-hour for account and post monitors, and 60 credits per active monitor-hour for keyword monitors\b(?![/-])/gu,
  /(?<![\d,.-])\*\*Zero-charge guarantee\.\*\* 0 credits on empty, failed, duplicate, or filtered searches\b(?![/-])/gu,
  /(?<![\d,.-])at USD 0\.00015 per unique, delivered, filter-matching result with 0 credits on empty calls\b(?![/-])/gu,
];

function withoutApprovedPublicPrices(file: string, line: string): string {
  const withoutMpp = file === "generated-api-contract.json" || file.startsWith("tests/")
    ? line.replaceAll(MPP_PRICE_PATTERN, " ")
    : line;
  const withoutResultPrice = publicResultPriceFiles.has(file)
    ? withoutMpp.replaceAll(PUBLIC_RESULT_PRICE_PATTERN, " ")
    : withoutMpp;
  if (file !== "README.md") {
    return withoutResultPrice;
  }
  let sanitized = withoutResultPrice;
  for (const pattern of APPROVED_README_CREDIT_PHRASES) {
    sanitized = sanitized.replaceAll(pattern, " ");
  }
  return sanitized;
}

const BENCHMARK_START = "<!-- trust:win:start -->";
const BENCHMARK_END = "<!-- trust:win:end -->";

function listCandidateFiles(): string[] {
  return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
    cwd: root,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  })
    .split("\0")
    .filter((file) => file.length > 0);
}

const violations: string[] = [];
for (const file of listCandidateFiles()) {
  if (ignoredFiles.has(file) || !scannedExtensions.has(extname(file))) {
    continue;
  }

  const filePath = join(root, file);
  if (!existsSync(filePath)) {
    continue;
  }

  let inBenchmark = false;
  for (const [index, rawLine] of readFileSync(filePath, "utf8").split("\n").entries()) {
    if (file === "README.md" && (rawLine === BENCHMARK_START || rawLine === BENCHMARK_END)) {
      inBenchmark = rawLine === BENCHMARK_START;
      continue;
    }
    if (inBenchmark) {
      continue;
    }
    const line = withoutApprovedPublicPrices(file, rawLine);
    for (const pattern of RESTRICTED_BILLING_PATTERNS) {
      if (pattern.value.test(line)) {
        violations.push(`${file}:${index + 1} contains ${pattern.label}`);
      }
    }
  }
}

if (violations.length > 0) {
  process.stderr.write(`Restricted public billing details found:\n${violations.map((violation) => `  ${violation}`).join("\n")}\n`);
  process.exit(1);
}

process.stdout.write("Public copy contains no restricted billing details\n");
