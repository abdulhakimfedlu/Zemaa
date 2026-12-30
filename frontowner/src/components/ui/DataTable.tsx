import { useState, type ReactNode } from 'react'
import { Button } from './Button'
import { EmptyState, type EmptyText } from './States'

export type Column<T> = { header: string; cell: (row: T) => ReactNode }

type DataTableProps<T extends { id: string }> = {
  /** Read by screen readers, such as "Schools". */
  caption: string
  columns: Column<T>[]
  rows: T[]
  empty: EmptyText
  pageSize?: number
}

/**
 * Table with page numbers. On phones each row becomes a small card.
 * Give it a `key` made from the filters, so it returns to page 1 when they change.
 */
export function DataTable<T extends { id: string }>({ caption, columns, rows, empty, pageSize = 10 }: DataTableProps<T>) {
  const [chosenPage, setPage] = useState(1)

  if (rows.length === 0) return <EmptyState {...empty} />

  const pages = Math.ceil(rows.length / pageSize)
  const page = Math.min(chosenPage, pages)
  const first = (page - 1) * pageSize
  const shown = rows.slice(first, first + pageSize)

  return (
    <div>
      <div className="overflow-x-auto md:rounded-2xl md:border md:border-line md:bg-panel">
        <table className="block w-full text-left md:table">
          <caption className="sr-only">{caption}</caption>
          <thead className="hidden md:table-header-group">
            <tr>
              {columns.map((column) => (
                <th key={column.header} scope="col" className="border-b border-line px-5 py-3.5 text-sm font-medium text-faint">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block space-y-3 md:table-row-group">
            {shown.map((row) => (
              <tr
                key={row.id}
                className="block rounded-2xl border border-line bg-panel p-4 md:table-row md:rounded-none md:border-0 md:bg-transparent md:hover:bg-tint md:[&:not(:last-child)>td]:border-b"
              >
                {columns.map((column) => (
                  <td
                    key={column.header}
                    className="flex items-start justify-between gap-6 border-line py-1.5 text-right md:table-cell md:px-5 md:py-3.5 md:text-left"
                  >
                    <span className="shrink-0 text-sm leading-6 text-faint md:hidden">{column.header}</span>
                    <span className="min-w-0 break-words">{column.cell(row)}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-faint" role="status">
          Showing {first + 1} to {first + shown.length} of {rows.length}
        </p>
        {pages > 1 && (
          <nav aria-label={`${caption} pages`} className="flex flex-wrap gap-2">
            {Array.from({ length: pages }, (_, index) => index + 1)
              .filter((number) => number === 1 || number === pages || Math.abs(number - page) <= 1)
              .map((number, index, list) => (
                <span key={number} className="flex items-center gap-2">
                  {index > 0 && number - list[index - 1] > 1 && <span className="text-faint">...</span>}
                  <Button
                    look={number === page ? 'main' : 'plain'}
                    aria-label={`Page ${number}`}
                    aria-current={number === page ? 'page' : undefined}
                    onClick={() => setPage(number)}
                    className="min-w-11 !px-3"
                  >
                    {number}
                  </Button>
                </span>
              ))}
          </nav>
        )}
      </div>
    </div>
  )
}
