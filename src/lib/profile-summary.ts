/// <reference lib="es2022.intl" />
// The full text lives in the profile. Prefer a complete introduction over a hard cut.
export function profileExcerpt(value: string, limit = 180) {
  const text = value.replace(/\s+/gu, " ").trim();
  if (text.length <= limit) return text;

  const paragraph = value.trim().split(/\n\s*\n/u, 1)[0].replace(/\s+/gu, " ").trim();
  if (paragraph.length <= limit) return paragraph;

  let end = 0;
  if (typeof Intl.Segmenter === "function") {
    const sentences = new Intl.Segmenter("bg", { granularity: "sentence" });
    for (const { index, segment } of sentences.segment(paragraph)) {
      const next = index + segment.trimEnd().length;
      if (next > limit) break;
      end = next;
    }
  }
  if (end) return paragraph.slice(0, end);

  const words = paragraph.slice(0, limit).replace(/\s+\S*$/u, "").replace(/[\s,;:–—-]+$/u, "");
  return words && words.length < limit ? words + "…" : "Виж пълното описание в профила.";
}
