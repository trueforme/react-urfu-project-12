import filter from 'leo-profanity';

const russianWords = filter.getDictionary('ru').filter((word) => /\p{Script=Cyrillic}/u.test(word));
filter.add(russianWords);

export function cleanText(text) {
  const cleaned = filter.clean(text);
  return cleaned.replace(/[\p{L}\p{M}\p{N}]+/gu, (word) => filter.clean(word));
}
