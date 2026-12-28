import { marked } from 'marked';
import DOMPurify from 'dompurify';

export function renderSafeMarkdown(md: string): string {
  const html = marked.parse(md || '', { breaks: true, gfm: true });
  return DOMPurify.sanitize(typeof html === 'string' ? html : '', {
    USE_PROFILES: { html: true },
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|\/|#)/i,
  });
}
