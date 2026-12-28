import { parse as parseYaml } from 'yaml';

export interface RawTemplateFile {
  id: string;
  filename: string;
  format: 'yaml' | 'markdown';
  raw: string;
  sha: string;
}

export interface IssueFormField {
  type: 'markdown' | 'input' | 'textarea' | 'dropdown' | 'checkboxes' | string;
  id?: string;
  attributes?: {
    label?: string;
    description?: string;
    placeholder?: string;
    value?: string;
    render?: string;
    multiple?: boolean;
    default?: number;
    options?: Array<string | { label?: string; required?: boolean }>;
  };
  validations?: {
    required?: boolean;
  };
}

export interface ParsedTemplate {
  id: string;
  filename: string;
  format: 'yaml' | 'markdown';
  name: string;
  description: string;
  titlePrefix: string;
  labels: string[];
  type?: string;
  body: IssueFormField[];
  unknownFields: string[];
}

const KNOWN_TYPES = new Set(['markdown', 'input', 'textarea', 'dropdown', 'checkboxes']);

export function splitBilingual(text: string | undefined, lang: 'zh' | 'en'): string {
  if (!text) return '';
  if (text.includes(' · ')) {
    const [en, zh] = text.split(' · ').map((s) => s.trim());
    return lang === 'zh' ? zh || en : en || zh;
  }
  if (text.includes(' / ')) {
    const parts = text.split(' / ').map((s) => s.trim());
    if (parts.length === 2) {
      return lang === 'zh' ? parts[1] || parts[0] : parts[0] || parts[1];
    }
  }
  return text;
}

export function splitBilingualMultiline(text: string | undefined, lang: 'zh' | 'en'): string {
  if (!text) return '';
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 2) {
    const hasCjk0 = /[\u4e00-\u9fff]/.test(lines[0]);
    const hasCjk1 = /[\u4e00-\u9fff]/.test(lines[1]);
    if (!hasCjk0 && hasCjk1) {
      return lang === 'zh' ? lines[1] : lines[0];
    }
  }
  return text;
}

export function parseTemplates(files: RawTemplateFile[]): ParsedTemplate[] {
  const result: ParsedTemplate[] = [];
  for (const f of files) {
    if (f.format !== 'yaml') continue;
    try {
      const doc = parseYaml(f.raw) as Record<string, unknown> | null;
      if (!doc || typeof doc !== 'object') continue;
      const body = Array.isArray(doc.body) ? (doc.body as IssueFormField[]) : [];
      const unknownFields = body
        .map((field) => field.type)
        .filter((t) => typeof t === 'string' && !KNOWN_TYPES.has(t));
      const labels = Array.isArray(doc.labels)
        ? doc.labels.map((l) => String(l).trim()).filter(Boolean)
        : [];
      result.push({
        id: f.id,
        filename: f.filename,
        format: f.format,
        name: typeof doc.name === 'string' ? doc.name : f.id,
        description: typeof doc.description === 'string' ? doc.description : '',
        titlePrefix: typeof doc.title === 'string' ? doc.title : '',
        labels,
        type: typeof doc.type === 'string' ? doc.type : undefined,
        body,
        unknownFields: Array.from(new Set(unknownFields)),
      });
    } catch {
      // skip broken template file
    }
  }
  return result;
}

export function buildMarkdownPreview(
  template: ParsedTemplate,
  values: Record<string, string | string[] | boolean[]>,
  username: string,
  attachments: Array<{ filename: string; contentType: string; sizeBytes: number; url: string }>,
  lang: 'zh' | 'en' = 'zh',
): string {
  const sections: string[] = [];
  for (const field of template.body) {
    if (field.type === 'markdown') continue;
    const id = field.id || '';
    const label = field.attributes?.label || id || 'Field';
    const val = values[id];

    if (field.type === 'input' || field.type === 'textarea') {
      const text = typeof val === 'string' ? val.trim() : '';
      if (!text) {
        sections.push(`### ${label}\n\n_No response_`);
      } else if (field.type === 'textarea' && field.attributes?.render) {
        sections.push(`### ${label}\n\n\`\`\`${field.attributes.render}\n${text}\n\`\`\``);
      } else {
        sections.push(`### ${label}\n\n${text}`);
      }
    } else if (field.type === 'dropdown') {
      if (Array.isArray(val)) {
        sections.push(`### ${label}\n\n${val.length > 0 ? val.join(', ') : '_No response_'}`);
      } else {
        sections.push(`### ${label}\n\n${val || '_No response_'}`);
      }
    } else if (field.type === 'checkboxes') {
      const opts = (field.attributes?.options || []).map((o) => (typeof o === 'string' ? o : o.label || ''));
      const checked = Array.isArray(val) ? val.map(Boolean) : [];
      const lines = opts.map((opt, i) => `- [${checked[i] ? 'x' : ' '}] ${opt}`);
      sections.push(`### ${label}\n\n${lines.join('\n')}`);
    } else if (typeof val === 'string' && val.trim()) {
      sections.push(`### ${label} (${field.type})\n\n${val.trim()}`);
    }
  }

  const bodySoFar = sections.join('\n\n');
  const unembeddedAttachments = attachments.filter((a) => !bodySoFar.includes(a.url));
  if (unembeddedAttachments.length > 0) {
    const lines = unembeddedAttachments.map((a) =>
      a.contentType.startsWith('image/')
        ? `- **${a.filename}**\n\n  ![${a.filename}](${a.url})`
        : `- [${a.filename}](${a.url}) (\`${a.contentType}\`, ${(a.sizeBytes / 1024).toFixed(1)} KB)`,
    );
    sections.push(`### Attachments · 附件\n\n${lines.join('\n')}`);
  }

  const displayName = username.trim() || (lang === 'en' ? 'Player' : '玩家');
  const attribution =
    lang === 'en'
      ? `> Submitted by **${displayName}** via **Erbium Issue Portal**`
      : `> 由 **${displayName}** 通过 **Erbium Issue 门户** 提交`;
  sections.push(`---\n\n${attribution}`);
  return sections.join('\n\n');
}
