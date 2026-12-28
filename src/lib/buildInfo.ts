import { execFileSync } from 'node:child_process';

let cachedHash: string | null = null;
const buildTimeIso = new Date().toISOString();

export function getCommitHash(): string {
  if (cachedHash !== null) return cachedHash;

  const envSha = process.env.GITHUB_SHA?.trim();
  if (envSha && envSha.length >= 7) {
    cachedHash = envSha.slice(0, 7);
    return cachedHash;
  }

  try {
    const out = execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], {
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    cachedHash = out || 'dev';
  } catch {
    cachedHash = 'dev';
  }

  return cachedHash;
}

export function getBuildTimeIso(): string {
  return buildTimeIso;
}

export function formatLocalizedDateTime(iso: string, locale: 'zh-CN' | 'en'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
