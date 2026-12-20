export type PaginationItem = { kind: 'page'; page: number } | { kind: 'gap' };

export const page = (value: number): PaginationItem => ({
  kind: 'page',
  page: value,
});

export const gap = (): PaginationItem => ({
  kind: 'gap',
});
export default function createPagination(currentPage: number, total: number) {
  throw new Error(
    `createPagination not implemented for current page ${currentPage} and total items ${total}`,
  );
}
