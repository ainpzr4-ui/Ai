export type TextStats = {
  words: number;
  characters: number;
  sentences: number;
  readingMinutes: number;
  flesch: number;
  label: "Very easy" | "Easy" | "Fairly easy" | "Standard" | "Fairly difficult" | "Difficult" | "Very difficult";
};

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

export function calculateTextStats(text: string): TextStats {
  const words = text.trim().match(/\b[\p{L}\p{N}'-]+\b/gu) ?? [];
  const sentences = text.trim().match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.filter((item) => item.trim()) ?? [];
  const syllables = words.reduce((total, word) => total + countSyllables(word), 0);
  const sentenceCount = Math.max(1, sentences.length);
  const wordCount = words.length;
  const flesch = wordCount
    ? Math.max(0, Math.min(100, 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount)))
    : 0;
  const label = flesch >= 90 ? "Very easy" : flesch >= 80 ? "Easy" : flesch >= 70 ? "Fairly easy" : flesch >= 60 ? "Standard" : flesch >= 50 ? "Fairly difficult" : flesch >= 30 ? "Difficult" : "Very difficult";
  return {
    words: wordCount,
    characters: text.length,
    sentences: sentenceCount,
    readingMinutes: wordCount ? Math.max(0.1, wordCount / 200) : 0,
    flesch: Math.round(flesch),
    label,
  };
}
