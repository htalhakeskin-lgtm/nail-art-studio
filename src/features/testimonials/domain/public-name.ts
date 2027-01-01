/** "ayşe nur KARA" → "Ayşe Nur K.": all a review ever shows of the person (BR-YRM-001). */
export function publicName(name: string): string {
  const parts = name
    .trim()
    .split(/[\s.]+/)
    .filter(Boolean)
    .map(
      (part) =>
        part.slice(0, 1).toLocaleUpperCase("tr-TR") + part.slice(1).toLocaleLowerCase("tr-TR"),
    );
  const last = parts.length > 1 ? parts.pop() : undefined;
  const first = parts.join(" ").slice(0, 34).trim();
  return last ? `${first} ${last.slice(0, 1)}.` : first;
}
