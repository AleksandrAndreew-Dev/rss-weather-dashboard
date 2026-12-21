import { Link } from 'react-router';
import { createPagination } from '../utils/createPagination';

type Props = {
  current: number;
  total: number;
  params: URLSearchParams;
};
export function Pagination({ current, total, params }: Props) {
  const buildPageLink = (page: number) => {
    const copy = new URLSearchParams(params);
    copy.set('page', page.toString());
    return `/?${copy}`;
  };
  return (
    <nav aria-label="Pagination">
      {current > 1 && <Link to={buildPageLink(current - 1)}>&lt;</Link>}

      {createPagination(current, total).map((item, index) => {
        if (item.kind === 'gap') {
          return <span key={index}>... </span>;
        }

        if (current === item.page) {
          return (
            <span key={index} className="current" aria-current="page">
              {item.page}
            </span>
          );
        }

        return (
          <Link key={index} to={buildPageLink(item.page)}>
            {item.page}
          </Link>
        );
      })}

      {current < total && <Link to={buildPageLink(current + 1)}>&gt;</Link>}
    </nav>
  );
}
