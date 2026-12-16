import { useState } from 'react';
import { useGet, type Page } from '@/lib';
import { DataTable, PageHeader, Pager } from '@/ui';

interface Entry {
  id: number;
  actor_id: string | null;
  action: string;
  table_name: string;
  record_id: string | null;
  changes: unknown;
  created_at: string;
}

export function Audit() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useGet<Page<Entry>>(`/admin/audit-logs?page=${page}`);
  return (
    <>
      <PageHeader title="Audit log" />
      <DataTable
        data={data?.items ?? []}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'When', cell: ({ row }) => new Date(row.original.created_at).toLocaleString('en-PK') },
          { header: 'Actor', cell: ({ row }) => <code className="text-xs">{row.original.actor_id?.slice(0, 8) ?? '—'}</code> },
          { header: 'Action', cell: ({ row }) => `${row.original.action} ${row.original.table_name}` },
          {
            header: 'Changes',
            cell: ({ row }) => (
              <details className="max-w-md text-xs">
                <summary className="cursor-pointer text-neutral-600">View</summary>
                <pre className="mt-1 overflow-x-auto rounded-lg bg-neutral-50 p-2">{JSON.stringify(row.original.changes, null, 2)}</pre>
              </details>
            ),
          },
        ]}
      />
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={setPage} />}
    </>
  );
}
