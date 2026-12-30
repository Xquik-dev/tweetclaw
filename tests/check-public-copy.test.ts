// SPDX-FileCopyrightText: 2026 Xquik Contributors
// SPDX-License-Identifier: MIT

import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

interface CheckRun {
  readonly status: number | null;
  readonly stderr: string;
  readonly stdout: string;
}

const ROOT = '.tmp/check-public-copy-test';
const DOLLAR = '$';
const CREDIT = 'credit';
const CREDITS = 'credits';

function runCopyCheck(): CheckRun {
  const result = spawnSync(
    process.execPath,
    ['scripts/check-public-copy.ts', '--root', ROOT],
    { encoding: 'utf8' },
  );
  return { status: result.status, stderr: result.stderr, stdout: result.stdout };
}

beforeEach(() => {
  mkdirSync('.tmp/check-public-copy-test', { recursive: true });
  spawnSync('git', ['init', '-q'], { cwd: ROOT, encoding: 'utf8' });
});

afterEach(() => {
  rmSync('.tmp/check-public-copy-test', { force: true, recursive: true });
});

describe('check-public-copy', () => {
  it.each([
    ['wrong read credit price of 5', ['Tweet reads cost 5', CREDITS, 'per result.'].join(' ')],
    ['wrong read credit price of 30', ['Tweet reads cost 30', CREDITS, 'per result.'].join(' ')],
    ['decimal credit price', ['Tweet reads cost 1.5', CREDITS, 'per result.'].join(' ')],
    ['credit range', ['Tweet reads cost 100 to 30', `${CREDITS}.`].join(' ')],
    ['prefixed comma credit count', ['Starter has 9,140,000', `${CREDITS}.`].join(' ')],
    ['plural result price suffix', ['Reads cost ', DOLLAR, '0.00015 per results page.'].join('')],
    ['prefixed digit before dollar result price', ['Reads cost 1', DOLLAR, '0.00015 per result.'].join('')],
    ['prefixed dash before dollar result price', ['Reads cost -', DOLLAR, '0.00015 per result.'].join('')],
    ['hyphenated result price suffix', ['Reads cost ', DOLLAR, '0.00015 per result-page.'].join('')],
    ['slash result price suffix', ['Reads cost ', DOLLAR, '0.00015 per result/hour.'].join('')],
    ['wrong article decimal credit price', ['X Articles cost 1.5', CREDITS, 'per call.'].join(' ')],
    ['wrong article credit range', ['X Articles cost 100 to 5', CREDITS, 'per call.'].join(' ')],
    ['wrong plan label for starter credits', ['Fake plan costs USD 20 per month for 140,000', `${CREDITS}.`].join(' ')],
  ])('refuses planted README line with %s', (_label, plantedLine) => {
    expect.assertions(2);
    writeFileSync('.tmp/check-public-copy-test/README.md', `# Fixture\n\n${plantedLine}\n`);
    const result = runCopyCheck();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('README.md:3 contains');
  });

  it('refuses the approved result price in unapproved files', () => {
    expect.assertions(2);
    mkdirSync('.tmp/check-public-copy-test/docs', { recursive: true });
    writeFileSync(
      '.tmp/check-public-copy-test/docs/extra.md',
      ['Pay-as-you-go reads cost ', DOLLAR, '0.00015 per result.\n'].join(''),
    );
    const result = runCopyCheck();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('docs/extra.md:1 contains exact currency amount');
  });

  it('allows exact canonical pricing phrases in README.md and approved listing files', () => {
    expect.assertions(2);
    const approvedReadme = [
      ['Pay-as-you-go reads cost ', DOLLAR, '0.00015 per result.'].join(''),
      ['- **Pay-as-you-go.** The minimum top-up is USD 10 for 66,666', `${CREDITS}, and ${CREDITS} never expire.`].join(' '),
      ['- **Starter plan.** USD 20 per month for 140,000', CREDITS, `(USD 0.00014 per ${CREDIT}).`].join(' '),
      ['- **Pro plan.** USD 99 per month for 770,000', CREDITS, `(USD 0.00013 per ${CREDIT}).`].join(' '),
      ['- **Business plan.** USD 199 per month for 1,670,000', CREDITS, `(USD 0.00012 per ${CREDIT}).`].join(' '),
      [
        '- **Public reads.** 1',
        CREDIT,
        'per delivered tweet, profile, reply, or follower. Live trend reads cost 1',
        CREDIT,
        'per request, however many trends they return. X Articles cost 5',
        CREDITS,
        'per call, and AI analysis costs 2',
        CREDITS,
        'per analyzed post.',
      ].join(' '),
      ['- **Tweets and replies.** 30', CREDITS, 'per text post or reply, plus 2', CREDITS, 'per started MB of attached media.'].join(' '),
      ['- **DMs and standard writes.** 10', CREDITS, 'per completed DM, like, repost, bookmark, or follow.'].join(' '),
      [
        '- **Active monitors.** 40',
        CREDITS,
        'per active monitor-hour for account and post monitors, and 60',
        CREDITS,
        'per active monitor-hour for keyword monitors.',
      ].join(' '),
      ['- **Zero-charge guarantee.** 0', CREDITS, 'on empty, failed, duplicate, or filtered searches.'].join(' '),
      ['Xquik runs at USD 0.00015 per unique, delivered, filter-matching result with 0', CREDITS, 'on empty calls.'].join(' '),
    ].join('\n');
    const listing = JSON.stringify({
      description: ['Plugin by Xquik from ', DOLLAR, '0.00015 per result.'].join(''),
    });
    writeFileSync('.tmp/check-public-copy-test/README.md', `${approvedReadme}\n`);
    writeFileSync('.tmp/check-public-copy-test/package.json', `${listing}\n`);
    writeFileSync('.tmp/check-public-copy-test/openclaw.plugin.json', `${listing}\n`);
    writeFileSync('.tmp/check-public-copy-test/context7.json', `${listing}\n`);
    const result = runCopyCheck();
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('Public copy contains no restricted billing details');
  });
});
