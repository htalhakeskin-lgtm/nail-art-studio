import { markdownToPlainText } from "@/lib/markdown";

const WORDS_PER_MINUTE = 180;

/** Whole minutes to read a Markdown text, rounded up. */
export function readingMinutes(markdown: string): number {
  const words = markdownToPlainText(markdown).split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
