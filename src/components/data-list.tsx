export type Column<T> = { header: string; cell: (row: T) => React.ReactNode };

type Props<T> = { columns: Column<T>[]; rows: T[]; rowKey: (row: T) => number };

// Stacked blocks on small screens, a table from lg up, where it fits beside the sidebar
export function DataList<T>({ columns, rows, rowKey }: Props<T>) {
  return (
    <>
      <ul className="space-y-3 lg:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-lg border border-stone-200 bg-white p-3">
            <dl className="space-y-2 text-sm">
              {columns.map((column) => (
                <div key={column.header} className="flex items-center justify-between gap-4">
                  <dt className="text-stone-600">{column.header}</dt>
                  <dd className="min-w-0 text-right break-words">{column.cell(row)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-lg border border-stone-200 bg-white lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 text-stone-600">
            <tr>
              {columns.map((column) => (
                <th key={column.header} scope="col" className="px-3 py-2 font-medium">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.header} className="px-3 py-2">
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
