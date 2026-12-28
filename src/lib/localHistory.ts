export interface LocalSubmissionEntry {
  number: number;
  title: string;
  url: string;
  templateId: string;
  createdAt: string;
}

const STORAGE_KEY = 'erbium_portal_submissions';
const MAX_ENTRIES = 20;

function isValidEntry(value: unknown): value is LocalSubmissionEntry {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  if (typeof item.number !== 'number' || !Number.isInteger(item.number) || item.number <= 0) {
    return false;
  }
  if (typeof item.title !== 'string' || typeof item.templateId !== 'string' || typeof item.createdAt !== 'string') {
    return false;
  }
  if (typeof item.url !== 'string') return false;
  try {
    const parsed = new URL(item.url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function loadLocalHistory(): LocalSubmissionEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidEntry).slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

export function saveLocalHistory(entry: LocalSubmissionEntry): void {
  if (!isValidEntry(entry)) return;
  try {
    const list = loadLocalHistory().filter((item) => item.number !== entry.number);
    list.unshift(entry);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_ENTRIES)));
  } catch {
    // ignore storage errors
  }
}
