import { Link } from 'react-router';
import { createPagination, type PaginationItem } from '../utils/createPagination';

type Props = {
  current: number;
  total: number;
  params: URLSearchParams;
};

function getPageNumber(item: PaginationItem): number {
  if (item.kind === 'gap') {
    throw new Error('expected a page');
  }
  return item.page;
}
export function Pagination({ current, total, params }: Props) {
  const buildPageLink = (page: number) => {
    const copy = new URLSearchParams(params);
    copy.set('page', page.toString());
    return `/?${copy}`;
  };

  return (
    <nav aria-label="Pagination">
      {current > 1 && (
        <Link to={buildPageLink(current - 1)} aria-label={`Go to page ${current - 1}`}>
          &lt;
        </Link>
      )}

      {createPagination(current, total).map((item, index, arr) => {
        const prev = arr[index - 1];
        const next = arr[index + 1];
        if (item.kind === 'gap') {
          return <span key={`gap-${getPageNumber(prev)}-${getPageNumber(next)}`}>... </span>;
        }

        if (current === item.page) {
          return (
            <span key={item.page} className="current" aria-current="page">
              {item.page}
            </span>
          );
        }

        return (
          <Link key={item.page} to={buildPageLink(item.page)}>
            {item.page}
          </Link>
        );
      })}

      {current < total && (
        <Link to={buildPageLink(current + 1)} aria-label={`Go to page ${current + 1}`}>
          &gt;
        </Link>
      )}
    </nav>
  );
}
