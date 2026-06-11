import { TablePagination } from '@mui/material';
import { useEffect, useState, type ReactNode } from 'react';

import { EmptyState } from '../EmptyState';
import { SimpleDataTable } from '../tables/SimpleDataTable';

type Column<T> = { key: string; label: string; render: (row: T) => ReactNode };
type Props<T extends { id: string | number }> = { rows: T[]; columns: Column<T>[]; emptyTitle?: string };

export function AppDataTable<T extends { id: string | number }>({ rows, columns, emptyTitle = 'No records found' }: Props<T>) {
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  useEffect(() => {
    setPage(0);
  }, [rows.length]);

  if (!rows.length) return <EmptyState title={emptyTitle} />;

  const paginatedRows = rows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <>
      <SimpleDataTable rows={paginatedRows} columns={columns} />
      {rows.length > rowsPerPage ? (
        <TablePagination
          component="div"
          count={rows.length}
          page={page}
          onPageChange={(_, next) => setPage(next)}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[10]}
        />
      ) : null}
    </>
  );
}
