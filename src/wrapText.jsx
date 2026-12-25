export default function wrapText(text) {
  const parts = [];
  let start = 0;
  for (const match of text.matchAll(/\S{10}(?=\S)/gu)) {
    const end = match.index + match[0].length;
    parts.push(text.slice(start, end), <wbr key={end} />);
    start = end;
  }
  return start ? [...parts, text.slice(start)] : text;
}
