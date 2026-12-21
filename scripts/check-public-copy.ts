#!/usr/bin/env node

// SPDX-FileCopyrightText: 2026 Xquik Contributors
// SPDX-License-Identifier: MIT

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MPP_PRICE_PATTERN, RESTRICTED_BILLING_PATTERNS } from "./public-copy-rules.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const scannedExtensions = new Set([".cjs", ".js", ".json", ".jsx", ".md", ".mjs", ".ts", ".tsx", ".yaml", ".yml"]);
const ignoredFiles = new Set(["scripts/check-public-copy.ts"]);
const publicResultPriceFiles = new Set([
  "README.md",
  "context7.json",
  "openclaw.plugin.json",
  "package.json",
]);
const PUBLIC_RESULT_PRICE_PATTERN = /\$0\.00015 per result/gu;
const PUBLIC_README_CANONICAL_CREDITS_PATTERN =
  /\b(?:0|1|2|5|10|30|66,666|140,000|770,000|1,670,000)\s+credits?(?:\s+per\s+(?:entry|hour|result))?\b/gu;

function withoutPublicMppPrices(file: string, line: string): string {
  const withoutMpp = file === "generated-api-contract.json" || file.startsWith("tests/")
    ? line.replaceAll(MPP_PRICE_PATTERN, "")
    : line;
  const withoutResultPrice = publicResultPriceFiles.has(file)
    ? withoutMpp.replaceAll(PUBLIC_RESULT_PRICE_PATTERN, "")
    : withoutMpp;
  return file === "README.md"
    ? withoutResultPrice.replaceAll(PUBLIC_README_CANONICAL_CREDITS_PATTERN, "")
    : withoutResultPrice;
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
    const line = withoutPublicMppPrices(file, rawLine);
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
