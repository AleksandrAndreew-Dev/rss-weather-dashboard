export type PaginationItem = { kind: 'page'; page: number } | { kind: 'gap' };

export const page = (value: number): PaginationItem => ({
  kind: 'page',
  page: value,
});

export const gap = (): PaginationItem => ({
  kind: 'gap',
});
export function createPagination(current: number, total: number): PaginationItem[] {
  if (total <= 0) return [];
  if (total <= 7) {
    return [...Array.from({ length: total }).keys()].map((index) => page(index + 1));
  }
  if (current < 1) current = 1;

  if (current > total) current = total;
  const left = current <= 3 ? [1, 2, 3] : [];
  const right = current >= total - 2 ? [total - 2, total - 1, total] : [];
  const unique = Array.from(
    new Set([1, current - 1, current, current + 1, total, ...left, ...right]),
  )
    .filter((item) => item >= 1 && item <= total)
    .toSorted((a, b) => a - b);

  const result: PaginationItem[] = [];
  unique.forEach((item, index, arr) => {
    result.push(page(item));
    if (arr[index + 1] - item > 2) result.push(gap());
    if (arr[index + 1] - item === 2) result.push(page(item + 1));
  });
  return result;
}
