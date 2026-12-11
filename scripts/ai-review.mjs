// Pre-commit AI code review: sends the staged diff to Claude through the Claude Code CLI (`claude -p`).
// It uses your Claude plan, so it needs no API key or API credits.
// No blocking issues -> exit 0 and the commit continues.
// Blocking issues    -> prints them and exits 1, so the commit is aborted.
// Nothing is written to disk: the review is only printed on screen and the session is not saved.
import { execFileSync, spawnSync } from 'node:child_process';

const MODEL = 'opus';

// Generated files that add noise to the review
const EXCLUDED_PATHS = [':(exclude)**/package-lock.json', ':(exclude)acum/**'];

const SYSTEM_PROMPT = `You are a senior code reviewer for a monorepo with a NestJS + TypeORM + PostgreSQL API (backend/) and a React + Redux Toolkit + Vite app (frontend/), both in TypeScript.
Review only the staged diff you receive.
The project could be built in phases, so root scripts and config may already refer to folders that do not exist yet (for example frontend/ before it is created). Do not report that as a blocker.
Report as "blocker" only real problems: bugs, broken logic, security issues, secrets or credentials in the code, type errors, tests that cannot pass, or clear violations of SOLID and clean code (a layer doing another layer's job, duplicated logic, misleading names).
Report as "suggestion" anything optional: style, naming preferences, small improvements.
Code, comments and changelog entries must be in English; flag Spanish text in them as a suggestion.
Keep each message short and concrete. If there is nothing to report, return an empty issues list.`;

const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string', description: 'One sentence about the change.' },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          severity: { type: 'string', enum: ['blocker', 'suggestion'] },
          location: { type: 'string', description: 'File path, with the line when known (path:line).' },
          message: { type: 'string' },
        },
        required: ['severity', 'location', 'message'],
        additionalProperties: false,
      },
    },
  },
  required: ['summary', 'issues'],
  additionalProperties: false,
};

const red = (text) => `\x1b[31m${text}\x1b[0m`;
const green = (text) => `\x1b[32m${text}\x1b[0m`;
const yellow = (text) => `\x1b[33m${text}\x1b[0m`;

function getStagedDiff() {
  return execFileSync('git', ['diff', '--cached', '--no-color', '--', '.', ...EXCLUDED_PATHS], {
    encoding: 'utf8',
    maxBuffer: 50 * 1024 * 1024,
  });
}

function requestReview(diff) {
  const run = spawnSync(
    'claude',
    [
      '-p',
      '--model',
      MODEL,
      '--tools',
      '', // the diff is all it needs: no file reads, no commands
      '--safe-mode', // skip your own CLAUDE.md, hooks and plugins
      '--no-session-persistence', // keep no transcript of the review
      '--output-format',
      'json',
      '--json-schema',
      JSON.stringify(REVIEW_SCHEMA),
      '--system-prompt',
      SYSTEM_PROMPT,
    ],
    { input: `Review this staged diff:\n\n${diff}`, encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 },
  );

  if (run.error?.code === 'ENOENT') {
    throw new Error('The Claude Code CLI (`claude`) is not installed or not in PATH.');
  }
  if (run.error) {
    throw run.error;
  }

  let result;
  try {
    result = JSON.parse(run.stdout);
  } catch {
    throw new Error((run.stderr || run.stdout || 'Claude Code returned no output.').trim());
  }

  if (result.is_error) {
    const message = String(result.result ?? 'Claude Code failed.');
    const hint = /auth|log ?in|oauth/i.test(message) ? '\n  Sign in with `claude auth login`.' : '';
    throw new Error(`${message}${hint}`);
  }

  return result.structured_output ?? JSON.parse(result.result);
}

function printIssues(issues, color) {
  for (const issue of issues) {
    console.log(color(`  - [${issue.severity}] ${issue.location}: ${issue.message}`));
  }
}

function main() {
  const diff = getStagedDiff();
  if (!diff.trim()) {
    console.log('AI review: no staged changes to review.');
    return 0;
  }

  console.log(`AI review: asking Claude (${MODEL}) to review the staged changes...`);

  let review;
  try {
    review = requestReview(diff);
  } catch (error) {
    console.error(red(`\n✖ AI review could not run: ${error instanceof Error ? error.message : String(error)}`));
    console.error('  Commit aborted. To commit without the review: git commit --no-verify');
    return 1;
  }

  const blockers = review.issues.filter((issue) => issue.severity === 'blocker');
  const suggestions = review.issues.filter((issue) => issue.severity === 'suggestion');

  if (blockers.length > 0) {
    console.error(red(`\n✖ AI review rejected the commit: ${review.summary}`));
    printIssues(blockers, red);
    printIssues(suggestions, yellow);
    console.error('\n  Fix the blockers, stage the changes and commit again.');
    return 1;
  }

  console.log(green(`✔ AI review approved: ${review.summary}`));
  printIssues(suggestions, yellow);
  return 0;
}

process.exitCode = main();
