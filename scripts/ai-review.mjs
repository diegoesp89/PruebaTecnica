// Pre-commit AI code review: sends the staged diff to Claude.
// No blocking issues -> exit 0 and the commit continues.
// Blocking issues    -> prints them and exits 1, so the commit is aborted.
// Nothing is written to disk: the review is only printed on screen.
import Anthropic from '@anthropic-ai/sdk';
import { execFileSync } from 'node:child_process';

const MODEL = 'claude-opus-5-5';

// Generated files that add noise to the review
const EXCLUDED_PATHS = [':(exclude)**/package-lock.json', ':(exclude)acum/**'];

const SYSTEM_PROMPT = `You are a senior code reviewer for a monorepo with a NestJS + TypeORM + PostgreSQL API (backend/) and a React + Redux Toolkit + Vite app (frontend/), both in TypeScript.
Review only the staged diff you receive.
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

async function requestReview(diff) {
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    // If the model declines, the API retries the same request on a fallback model
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: {
      effort: 'medium',
      format: { type: 'json_schema', schema: REVIEW_SCHEMA },
    },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: `Review this staged diff:\n\n${diff}` }],
  });

  if (response.stop_reason === 'refusal') {
    throw new Error('Claude declined to review this diff.');
  }
  if (response.stop_reason === 'max_tokens') {
    throw new Error('The review was cut off before it finished.');
  }

  const text = response.content.find((block) => block.type === 'text');
  if (!text) {
    throw new Error('Claude returned no review.');
  }
  return JSON.parse(text.text);
}

function printIssues(issues, color) {
  for (const issue of issues) {
    console.log(color(`  - [${issue.severity}] ${issue.location}: ${issue.message}`));
  }
}

function describeError(error) {
  if (error instanceof Anthropic.AuthenticationError) {
    return 'Claude rejected the credentials. Run `ant auth login` or set ANTHROPIC_API_KEY.';
  }
  if (error instanceof Anthropic.RateLimitError) {
    return 'Claude API rate limit reached. Try again in a moment.';
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return 'Could not reach the Claude API. Check your connection.';
  }
  if (error instanceof Anthropic.APIError) {
    return `Claude API error ${error.status}: ${error.message}`;
  }
  if (error instanceof Anthropic.AnthropicError) {
    return `${error.message}\n  Sign in with \`ant auth login\` or set ANTHROPIC_API_KEY.`;
  }
  return error instanceof Error ? error.message : String(error);
}

async function main() {
  const diff = getStagedDiff();
  if (!diff.trim()) {
    console.log('AI review: no staged changes to review.');
    return 0;
  }

  console.log(`AI review: asking ${MODEL} to review the staged changes...`);

  let review;
  try {
    review = await requestReview(diff);
  } catch (error) {
    console.error(red(`\n✖ AI review could not run: ${describeError(error)}`));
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

process.exitCode = await main();
