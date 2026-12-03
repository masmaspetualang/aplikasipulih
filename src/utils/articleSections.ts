type Points = Record<string, string | string[]>;

export function readStructuredSection(content: string[] | null | undefined): Points | null {
  const first = content?.[0];
  if (!first?.startsWith('{')) return null;
  try {
    const value: unknown = JSON.parse(first);
    return value && typeof value === 'object' ? value as Points : null;
  } catch {
    return null;
  }
}

export function writeStructuredSection(title: string, value: Points) {
  return { title, content: [JSON.stringify(value)] };
}

export function asPoints(value: string | string[] | undefined): string[] {
  const items = Array.isArray(value) ? value : (value ?? '').split('\n');
  return items.map((item) => item.trim()).filter(Boolean);
}

export function toLines(value: string | string[] | undefined): string {
  return asPoints(value).join('\n');
}
