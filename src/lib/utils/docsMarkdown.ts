const SITE_ORIGIN = 'https://sveltebits.xyz';

const SKIP_SELECTOR = [
  '.docs-button-bar',
  '.docs-page-actions',
  '.docs-code-header',
  '.docs-step-marker',
  '.docs-segmented',
  '.docs-code-options',
  '.linenumber',
  'button',
  'select',
  'svg'
].join(',');

const shouldSkip = (el: Element) => typeof el.matches === 'function' && el.matches(SKIP_SELECTOR);

const collapse = (text: string) => text.replace(/\s+/g, ' ');

const absoluteUrl = (href: string | null) => {
  if (!href) return '';
  try {
    return new URL(href, window.location.origin).href.replace(window.location.origin, SITE_ORIGIN);
  } catch {
    return href;
  }
};

function inlineToMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return collapse(node.textContent ?? '');
  if (node.nodeType !== Node.ELEMENT_NODE) return '';
  const element = node as Element;
  if (shouldSkip(element)) return '';

  const inner = Array.from(node.childNodes).map(inlineToMarkdown).join('');
  const tag = element.tagName.toLowerCase();

  switch (tag) {
    case 'code':
      return inner.trim() ? `\`${inner.trim()}\`` : '';
    case 'strong':
    case 'b':
      return inner.trim() ? `**${inner.trim()}**` : '';
    case 'em':
    case 'i':
      return inner.trim() ? `*${inner.trim()}*` : '';
    case 'br':
      return '\n';
    case 'a':
      return linkToMarkdown(element, inner.trim());
    case 'span':
      if (element.classList.contains('docs-highlight')) {
        return inner.trim() ? `**${inner.trim()}**` : '';
      }
      return inner;
    default:
      return inner;
  }
}

const inlineOf = (el: Element) =>
  inlineToMarkdown(el)
    .replace(/[ \t]+/g, ' ')
    .trim();

function linkToMarkdown(link: Element, label: string) {
  if (!label) return '';
  const href = absoluteUrl(link.getAttribute('href'));
  return href ? `[${label}](${href})` : label;
}

function codeBlockToMarkdown(pre: Element) {
  const clone = pre.cloneNode(true) as Element;
  clone.querySelectorAll('.linenumber').forEach((n) => n.remove());

  const code = (clone.textContent ?? '').trim();
  if (!code) return '';

  const classNames = `${pre.className || ''} ${pre.querySelector('code')?.className || ''}`;
  const langMatch = /language-([a-z0-9]+)/i.exec(classNames);
  const lang = langMatch && langMatch[1] !== 'null' ? langMatch[1] : '';

  return `\`\`\`${lang}\n${code}\n\`\`\``;
}

const blocksOf = (el: Element): string => Array.from(el.children).map(blockToMarkdown).filter(Boolean).join('\n\n');

function listToMarkdown(list: Element, ordered: boolean) {
  const items = Array.from(list.children)
    .filter((li) => li.tagName.toLowerCase() === 'li' && !shouldSkip(li))
    .map((li, i) => {
      const text = li.matches('.docs-step, .docs-cmd, .changelog-day, .changelog-entry') ? blocksOf(li) : inlineOf(li);
      if (!text) return '';
      const marker = ordered ? `${i + 1}. ` : '- ';
      return marker + text.replace(/\n(?=.)/g, '\n' + ' '.repeat(marker.length));
    })
    .filter(Boolean);
  return items.join(items.some((item) => item.includes('\n')) ? '\n\n' : '\n');
}

function controlStateToMarkdown(el: Element) {
  if (el.classList.contains('docs-segmented')) {
    const label = el.querySelector('.docs-segment.is-active .docs-segment-label');
    const text = label ? collapse(label.textContent ?? '').trim() : '';
    return text ? `_Selected: **${text}**_` : '';
  }

  if (el.classList.contains('docs-code-options')) {
    const parts = Array.from(el.querySelectorAll<HTMLSelectElement | HTMLButtonElement>('select, button[aria-pressed="true"]'))
      .map((control) => (((control as HTMLSelectElement).selectedOptions?.[0] ?? control).textContent ?? '').trim())
      .filter(Boolean);
    return parts.length ? `_Selected stack: **${parts.join(' + ')}**_` : '';
  }

  return '';
}

function blockToMarkdown(el: Element): string {
  if (el.classList && (el.classList.contains('docs-segmented') || el.classList.contains('docs-code-options'))) {
    return controlStateToMarkdown(el);
  }
  if (shouldSkip(el) || el.getAttribute('aria-hidden') === 'true') return '';
  const tag = el.tagName.toLowerCase();

  switch (tag) {
    case 'h1':
      return `# ${inlineOf(el)}`;
    case 'h2':
      return `## ${inlineOf(el)}`;
    case 'h3':
      return el.classList.contains('docs-step-title') ? `**${inlineOf(el)}**` : `### ${inlineOf(el)}`;
    case 'h4':
      return `#### ${inlineOf(el)}`;
    case 'h5':
    case 'h6':
      return `##### ${inlineOf(el)}`;
    case 'a': {
      const title = el.querySelector('h2, h3, .docs-link-tile-title');
      if (!title) return inlineOf(el);
      const description = el.querySelector('p, .docs-link-tile-desc');
      const link = linkToMarkdown(el, inlineOf(title));
      return description ? `${link} — ${inlineOf(description)}` : link;
    }
    case 'span': {
      const command = el.querySelector(':scope.docs-cmd-line > code');
      return command ? codeBlockToMarkdown(command) : inlineOf(el);
    }
    case 'time':
    case 'p':
      return inlineOf(el);
    case 'ul':
      return listToMarkdown(el, false);
    case 'ol':
      return listToMarkdown(el, true);
    case 'pre':
      return codeBlockToMarkdown(el);
    case 'blockquote':
      return inlineOf(el)
        .split('\n')
        .map((l) => `> ${l}`)
        .join('\n');
    case 'hr':
      return '---';
    default: {
      const pre = tag === 'div' && el.classList.contains('docs-code') ? el.querySelector('pre') : null;
      if (pre) return codeBlockToMarkdown(pre);
      return blocksOf(el);
    }
  }
}

export function sectionToMarkdown(section: Element | null | undefined, { sourceUrl }: { sourceUrl?: string } = {}) {
  if (!section) return '';

  const body = blocksOf(section);

  const source = sourceUrl || absoluteUrl(window.location.pathname);
  const attribution = `> Source: ${source}\n> Svelte Bits — an open source collection of animated Svelte components.`;

  const [firstLine, ...rest] = body.split('\n\n');
  if (firstLine && firstLine.startsWith('# ')) {
    return `${firstLine}\n\n${attribution}\n\n${rest.join('\n\n')}`.trim() + '\n';
  }
  return `${attribution}\n\n${body}`.trim() + '\n';
}

