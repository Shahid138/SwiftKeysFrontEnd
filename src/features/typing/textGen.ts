import { WORD_CORPUS } from "@/data/wordCorpus";
import { QUOTES, QUOTE_LENGTH_RANGES, type Quote } from "@/data/quotes";
import type { QuoteLength, TestConfig } from "./types";

const rand = (n: number) => Math.floor(Math.random() * n);
const pick = <T>(arr: readonly T[]): T => arr[rand(arr.length)];

const randomNumber = () => String(rand(10 ** (1 + rand(4))));

const capitalize = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * Random words (with replacement, never the same word twice in a row),
 * optionally decorated with punctuation and numbers.
 */
export function generateWordList(
  count: number,
  opts: { punctuation: boolean; numbers: boolean },
  previous?: string
): string[] {
  const out: string[] = [];
  let last = previous ?? "";
  let sentenceStart = !previous || /[.!?]$/.test(previous);

  for (let i = 0; i < count; i++) {
    let word: string;
    do {
      word = pick(WORD_CORPUS);
    } while (word === last && WORD_CORPUS.length > 1);
    last = word;

    if (opts.numbers && Math.random() < 0.12) {
      word = randomNumber();
    }

    if (opts.punctuation) {
      if (sentenceStart) word = capitalize(word);
      sentenceStart = false;

      const r = Math.random();
      if (r < 0.08) {
        word += pick([".", ".", ".", "?", "!"]);
        sentenceStart = true;
      } else if (r < 0.16) {
        word += pick([",", ",", ",", ";", ":"]);
      } else if (r < 0.19) {
        word = `"${word}"`;
      } else if (r < 0.21) {
        word = `(${word})`;
      } else if (r < 0.23) {
        word += "'s";
      } else if (r < 0.245 && i < count - 1) {
        out.push(word, "-");
        continue;
      }
    }
    out.push(word);
  }

  if (opts.punctuation && out.length && !/[.!?]$/.test(out[out.length - 1])) {
    out[out.length - 1] += ".";
  }
  return out;
}

export function pickQuote(length: QuoteLength, exclude?: string): Quote {
  const [min, max] = QUOTE_LENGTH_RANGES[length];
  let pool = QUOTES.filter((q) => q.text.length >= min && q.text.length <= max);
  if (pool.length > 1 && exclude) pool = pool.filter((q) => q.text !== exclude);
  return pick(pool.length ? pool : QUOTES);
}

export const splitText = (text: string) => text.trim().split(/\s+/).filter(Boolean);

export interface GeneratedTest {
  words: string[];
  source?: string;
}

/** Initial words for a test. Time mode gets a buffer that is extended while typing. */
export function generateTest(
  config: TestConfig,
  customText: string,
  previousQuote?: string
): GeneratedTest {
  const opts = { punctuation: config.punctuation, numbers: config.numbers };
  switch (config.mode) {
    case "time":
      return { words: generateWordList(100, opts) };
    case "words":
      return { words: generateWordList(config.wordCount, opts) };
    case "quote": {
      const q = pickQuote(config.quoteLength, previousQuote);
      return { words: splitText(q.text), source: q.source };
    }
    case "custom": {
      const words = splitText(customText);
      return { words: words.length ? words : splitText("type your own text here") };
    }
  }
}
