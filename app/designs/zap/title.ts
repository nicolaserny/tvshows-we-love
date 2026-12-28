/** Characters on the widest line when a title is set on up to two lines. */
export function titleLength(name: string) {
  const words = name.split(" ");
  let best = name.length;
  for (let i = 1; i < words.length; i++) {
    best = Math.min(
      best,
      Math.max(
        words.slice(0, i).join(" ").length,
        words.slice(i).join(" ").length,
      ),
    );
  }
  return Math.max(best, 6);
}
