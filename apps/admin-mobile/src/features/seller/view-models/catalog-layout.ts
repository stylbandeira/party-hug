export function catalogColumnCount(width: number): number {
  const horizontalPadding = 48;
  const gap = 8;
  const minimumCardWidth = 104;
  return Math.max(1, Math.min(5, Math.floor((width - horizontalPadding + gap) / (minimumCardWidth + gap))));
}
