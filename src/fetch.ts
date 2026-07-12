import * as cheerio from 'cheerio';

const BASE_URL = 'https://forecast.weather.gov/product.php';

const SECONDARY_SECTIONS = ['AVIATION', 'MARINE'];

export function classifySection(name: string): 'primary' | 'secondary' {
  const upper = name.toUpperCase();
  return SECONDARY_SECTIONS.some((s) => upper.includes(s)) ? 'secondary' : 'primary';
}

export function parseSections(text: string) {
  const lines = text.split('\n');
  const sections: Array<{ name: string; content: string; priority: 'primary' | 'secondary' }> = [];

  let currentName = '';
  let currentLines: string[] = [];

  const flush = () => {
    if (!currentName) return;
    sections.push({
      name: currentName,
      content: currentLines.join('\n').trim(),
      priority: classifySection(currentName),
    });
    currentName = '';
    currentLines = [];
  };

  for (const line of lines) {
    if (line === '&&' || line === '$$') {
      flush();
      continue;
    }

    // Section header: .NAME... or .NAME /qualifier/...
    const match = line.match(/^\.([A-Z][A-Z0-9\s/().-]*?)\.\.\./);
    if (match) {
      flush();
      currentName = match[1].trim();
      const rest = line.slice(match[0].length);
      if (rest.trim()) currentLines.push(rest);
    } else if (currentName) {
      currentLines.push(line);
    }
  }

  flush();
  return sections;
}

export async function fetchDiscussion(
  office: string,
  product = 'AFD',
  version = 1
): Promise<{ raw: string; office: string; issuedAt: string; sections: ReturnType<typeof parseSections> }> {
  const params = new URLSearchParams({
    site: 'NWS',
    issuedby: office.toUpperCase(),
    product: product.toUpperCase(),
    format: 'CI',
    version: String(version),
    glossary: '1',
    highlight: 'off',
  });

  const response = await fetch(`${BASE_URL}?${params}`);
  if (!response.ok) {
    throw new Error(`weather.gov returned ${response.status} ${response.statusText}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  const raw = $('pre').first().text().trim();
  if (!raw) {
    throw new Error('Could not extract discussion text from page — the HTML structure may have changed');
  }

  const issuedAtMatch = raw.match(/(\d{3,4} [AP]M \w{3} \w{3} \w{3} \d+ \d{4})/);
  const officeMatch = raw.match(/National Weather Service (.+)/);

  if (!issuedAtMatch) {
    console.error('Warning: could not extract issue timestamp — weather.gov may have changed its format.');
  }
  if (!officeMatch) {
    console.error('Warning: could not extract office name — weather.gov may have changed its format.');
  }

  return {
    raw,
    office: officeMatch?.[1]?.trim() ?? office.toUpperCase(),
    issuedAt: issuedAtMatch?.[1] ?? '',
    sections: parseSections(raw),
  };
}
