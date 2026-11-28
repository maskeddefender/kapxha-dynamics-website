/** Split a title into ≤2 balanced lines for the masked headline reveal. */
export function splitTitle(title: string, max = 14): string[] {
  const words = title.split(" ");
  if (title.length <= max || words.length < 2) return [title];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (d < bestDiff) {
      bestDiff = d;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}
