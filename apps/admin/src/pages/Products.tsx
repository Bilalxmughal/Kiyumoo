import { useState } from 'react';
import { can, useGet, useSave, type Me, type Page } from '@/lib';
import { Badge, Button, DataTable, PageHeader, Pager, inputClass } from '@/ui';

interface Product {
  id: string;
  name: string;
  status: string;
  admin_hidden: boolean;
  category_id: string | null;
  brand: { name: string } | null;
  category: { name: string } | null;
}

interface Category {
  id: string;
  name: string;
}

export function Products({ me }: { me: Me }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const params = new URLSearchParams({ page: String(page), ...(search && { search }), ...(status && { status }) });
  const { data, isLoading, error } = useGet<Page<Product>>(`/admin/products?${params}`);
  const categories = useGet<Category[]>('/admin/categories', can(me, 'categories:view'));
  const save = useSave();
  const update = (id: string, body: unknown) => save.mutate({ path: `/admin/products/${id}`, method: 'PATCH', body });
  const editable = can(me, 'catalogue:update');

  return (
    <>
      <PageHeader title="Products">
        <input className={inputClass} placeholder="Search products" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select className={inputClass} value={status} aria-label="Status" onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
          <option value="hidden">Hidden by admin</option>
        </select>
      </PageHeader>
      <DataTable
        data={data?.items ?? []}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'Product', accessorKey: 'name' },
          { header: 'Brand', cell: ({ row }) => row.original.brand?.name ?? '—' },
          {
            header: 'Category',
            cell: ({ row }) => editable && categories.data ? (
              <select
                className={inputClass}
                aria-label={`Category for ${row.original.name}`}
                value={row.original.category_id ?? ''}
                disabled={save.isPending}
                onChange={e => update(row.original.id, { category_id: e.target.value || null })}
              >
                <option value="">Uncategorised</option>
                {categories.data.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            ) : (row.original.category?.name ?? '—'),
          },
          { header: 'Status', cell: ({ row }) => <Badge>{row.original.admin_hidden ? 'hidden' : row.original.status}</Badge> },
          {
            header: '',
            id: 'actions',
            cell: ({ row }) => editable && (
              <div className="flex justify-end">
                <Button variant={row.original.admin_hidden ? 'accent' : 'danger'} disabled={save.isPending} onClick={() => update(row.original.id, { admin_hidden: !row.original.admin_hidden })}>
                  {row.original.admin_hidden ? 'Unhide' : 'Hide'}
                </Button>
              </div>
            ),
          },
        ]}
      />
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={setPage} />}
    </>
  );
}
