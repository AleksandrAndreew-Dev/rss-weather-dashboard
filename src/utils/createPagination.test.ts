import { describe, expect, it } from 'vitest';
import { createPagination, gap, page } from './createPagination';

describe('createPagination', () => {
  it('returns first page (`current = 1`, `total = 42`)', () => {
    expect(createPagination(1, 42)).toEqual([page(1), page(2), page(3), gap(), page(42)]);
  });
  it('returns second page (`current = 2`, `total = 42`)', () => {
    expect(createPagination(2, 42)).toEqual([page(1), page(2), page(3), gap(), page(42)]);
  });

  it('returns page before last (`current = 41`, `total = 42`)', () => {
    expect(createPagination(41, 42)).toEqual([page(1), gap(), page(40), page(41), page(42)]);
  });
  it('returns end of list (`current = 42`, `total = 42`)', () => {
    expect(createPagination(42, 42)).toEqual([page(1), gap(), page(40), page(41), page(42)]);
  });
  it('returns small list (`current = 3`, `total = 5`)', () => {
    expect(createPagination(3, 5)).toEqual([page(1), page(2), page(3), page(4), page(5)]);
  });
  it('returns list of two (`current = 1`, `total = 2`)', () => {
    expect(createPagination(1, 2)).toEqual([page(1), page(2)]);
  });
  it('returns very small list (`current = 1`, `total = 3`)', () => {
    expect(createPagination(1, 3)).toEqual([page(1), page(2), page(3)]);
  });
});
describe('createPagination', () => {
  it('returns all pages at threshold boundary (`current = 4`, `total = 7`)', () => {
    expect(createPagination(4, 7)).toEqual([
      page(1),
      page(2),
      page(3),
      page(4),
      page(5),
      page(6),
      page(7),
    ]);
  });
  it('inserts middle page when left gap is 2 (`current = 4`, `total = 8`)', () => {
    expect(createPagination(4, 8)).toEqual([
      page(1),
      page(2),
      page(3),
      page(4),
      page(5),
      gap(),
      page(8),
    ]);
  });
  it('inserts middle page when right gap is 2 (`current = 5`, `total = 8`)', () => {
    expect(createPagination(5, 8)).toEqual([
      page(1),
      gap(),
      page(4),
      page(5),
      page(6),
      page(7),
      page(8),
    ]);
  });
});

describe('createPagination', () => {
  it('returns two gaps in the middle (`current = 20`, `total = 42`)', () => {
    expect(createPagination(20, 42)).toEqual([
      page(1),
      gap(),
      page(19),
      page(20),
      page(21),
      gap(),
      page(42),
    ]);
  });

  it('returns current > total (`current = 43`, `total = 42`)', () => {
    expect(createPagination(43, 42)).toEqual([page(1), gap(), page(40), page(41), page(42)]);
  });
  it('returns current < min (`current = -5`, `total = 1`)', () => {
    expect(createPagination(-5, 1)).toEqual([page(1)]);
  });
  it('returns empty list for non-positive total (`current = 1`, `total = 0`)', () => {
    expect(createPagination(1, 0)).toEqual([]);
  });
});
