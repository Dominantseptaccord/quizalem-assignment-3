export const rowHeight = 40;
const overscan = 5;

export function visibleRows(count, scrollTop, viewportHeight) {
  const firstVisible = Math.min(count, Math.floor(scrollTop / rowHeight));
  const start = Math.max(0, firstVisible - overscan);
  const end = Math.min(count, firstVisible + Math.ceil(viewportHeight / rowHeight) + overscan + 1);
  return { start, end, top: start * rowHeight, bottom: (count - end) * rowHeight };
}
