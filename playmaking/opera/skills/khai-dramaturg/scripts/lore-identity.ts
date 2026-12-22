export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('expected a mapping');
  }
  return value as Record<string, unknown>;
}

export function fields(value: Record<string, unknown>, allowed: string[]) {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) throw new Error(`unexpected field ${key}`);
  }
}

export function requiredText(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '') throw new Error('expected nonempty text');
  return value;
}

export function list(value: unknown): unknown[] {
  if (!Array.isArray(value)) throw new Error('expected a list');
  return value;
}

export function normalizeText(value: string): string {
  return value.normalize('NFC').toLowerCase().trim().replace(/\s+/gu, ' ').normalize('NFC');
}

export function orcid(value: string): string {
  const identifier = value.trim().replace(/^(?:https?:\/\/orcid\.org\/|orcid:)/i, '')
    .replaceAll('-', '').toUpperCase();
  if (!/^\d{15}[\dX]$/.test(identifier)) throw new Error('invalid ORCID form');
  let total = 0;
  for (const digit of identifier.slice(0, 15)) total = (total + Number(digit)) * 2;
  const check = (12 - total % 11) % 11;
  if (identifier.at(-1) !== (check === 10 ? 'X' : String(check))) throw new Error('invalid ORCID checksum');
  return 'orcid:' + identifier.match(/.{4}/g)!.join('-');
}

export function publicationKey(input: string): string {
  const value = input.trim();
  const resolver = /^https?:\/\/(?:dx\.)?doi\.org\/([^?#]+)(?:[?#].*)?$/i.exec(value);
  const doi = resolver ? decodeURIComponent(resolver[1]) : value.replace(/^doi:/i, '');
  if (/^10\.\d+\/\S+$/u.test(doi)) {
    return 'doi:' + doi.replace(/[A-Z]/g, letter => letter.toLowerCase());
  }
  if (/^isbn:/i.test(value)) {
    const digits = value.slice(5).replace(/[ -]/g, '');
    if (!/^97[89]\d{10}$/.test(digits)) throw new Error('invalid ISBN-13 form');
    const sum = Array.from(digits).reduce((total, digit, index) => total + Number(digit) * (index % 2 ? 3 : 1), 0);
    if (sum % 10 !== 0) throw new Error('invalid ISBN-13 checksum');
    return 'isbn:' + digits;
  }
  if (value.startsWith('url:') && /^https?:\/\//i.test(value.slice(4)) && !/\s/u.test(value.slice(4))) {
    new URL(value.slice(4));
    return value;
  }
  if (value.startsWith('bib:')) {
    const tuple = list(JSON.parse(value.slice(4)));
    if (tuple.length !== 3) throw new Error('expected [authors,title,year] after bib:');
    return bibliography(list(tuple[0]).map(requiredText), requiredText(tuple[1]), tuple[2]);
  }
  throw new Error('expected a DOI, ISBN-13, stable version URL or bibliography key');
}

export function bibliography(authors: string[], title: string, year: unknown): string {
  if (!Number.isInteger(year) || Number(year) < 1) throw new Error('expected a positive integer publication year');
  if (!authors.length) throw new Error('expected at least one credited author');
  return 'bib:' + JSON.stringify([authors.map(normalizeText), normalizeText(title), year]);
}
