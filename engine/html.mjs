// Template helper: html`...` escapes every value unless it is already markup.

class Markup {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

const ENTITY = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escape = (value) => String(value).replace(/[&<>"]/g, (c) => ENTITY[c]);

function flat(value) {
  if (value === null || value === undefined || value === false || value === true) return '';
  if (value instanceof Markup) return value.text;
  if (Array.isArray(value)) return value.map(flat).join('');
  return escape(value);
}

/** Marks a trusted string as markup. */
export const raw = (text) => new Markup(String(text));

export const html = (strings, ...values) =>
  raw(strings.reduce((out, part, i) => out + part + (i < values.length ? flat(values[i]) : ''), ''));

/** JSON for a <script type="application/json"> block. */
export const json = (value) => raw(JSON.stringify(value).replace(/</g, '\\u003c'));

/** Removes indentation and the line breaks between tags. <template data-verbatim> keeps its text as written. */
export const tidy = (text) => text
  .split(/(<template data-verbatim>[\s\S]*?<\/template>)/)
  .map((part, i) => (i % 2 ? part : part.replace(/>\s*\n\s*</g, '><').replace(/\n\s+/g, '\n')))
  .join('').replace(/>\s*\n\s*(<\/?(?:template|div))/g, '>$1').trim();
