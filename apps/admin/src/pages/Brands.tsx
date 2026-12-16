import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { can, useGet, useSave, type Me, type Page } from '@/lib';
import { Badge, Button, DataTable, Field, Modal, PageHeader, Pager, inputClass } from '@/ui';

interface Brand {
  id: string;
  name: string;
  city: string | null;
  description: string | null;
  status: string;
  is_verified: boolean;
  cashback_pct: number;
}

interface Form {
  name: string;
  city: string;
  description: string;
  cashback_pct: number;
  is_verified: boolean;
}

function EditBrand({ brand, onClose }: { brand: Brand; onClose: () => void }) {
  const save = useSave();
  const { register, handleSubmit } = useForm<Form>({
    defaultValues: {
      name: brand.name,
      city: brand.city ?? '',
      description: brand.description ?? '',
      cashback_pct: brand.cashback_pct,
      is_verified: brand.is_verified,
    },
  });
  const submit = handleSubmit(v =>
    save.mutate(
      { path: `/admin/brands/${brand.id}`, method: 'PATCH', body: { ...v, city: v.city || null, description: v.description || null } },
      { onSuccess: onClose },
    ),
  );
  return (
    <Modal title={`Edit ${brand.name}`} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Name"><input className={inputClass} required {...register('name')} /></Field>
        <Field label="City"><input className={inputClass} {...register('city')} /></Field>
        <Field label="Description"><textarea className={inputClass} rows={3} {...register('description')} /></Field>
        <Field label="Cashback %"><input className={inputClass} type="number" step="0.01" min="0" max="99.99" required {...register('cashback_pct', { valueAsNumber: true })} /></Field>
        <label className="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" {...register('is_verified')} /> Verified brand</label>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>Save</Button>
        </div>
      </form>
    </Modal>
  );
}

export function Brands({ me }: { me: Me }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [editing, setEditing] = useState<Brand | null>(null);
  const close = useCallback(() => setEditing(null), []);
  const params = new URLSearchParams({ page: String(page), ...(search && { search }), ...(status && { status }) });
  const { data, isLoading, error } = useGet<Page<Brand>>(`/admin/brands?${params}`);
  const save = useSave();

  const toggle = (brand: Brand) => {
    const suspend = brand.status !== 'suspended';
    if (!window.confirm(suspend ? `Suspend ${brand.name}? Its products will disappear from the app.` : `Reactivate ${brand.name}?`)) return;
    save.mutate({ path: `/admin/brands/${brand.id}`, method: 'PATCH', body: { status: suspend ? 'suspended' : 'approved' } });
  };

  return (
    <>
      <PageHeader title="Brands">
        <input className={inputClass} placeholder="Search brands" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        <select className={inputClass} value={status} aria-label="Status" onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </select>
      </PageHeader>
      <DataTable
        data={data?.items ?? []}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'Name', accessorKey: 'name' },
          { header: 'City', cell: ({ row }) => row.original.city || '—' },
          { header: 'Status', cell: ({ row }) => <Badge>{row.original.status}</Badge> },
          { header: 'Verified', cell: ({ row }) => (row.original.is_verified ? 'Yes' : 'No') },
          { header: 'Cashback', cell: ({ row }) => `${row.original.cashback_pct}%` },
          {
            header: '',
            id: 'actions',
            cell: ({ row }) => can(me, 'brands:update') && (
              <div className="flex justify-end gap-2">
                <Button onClick={() => setEditing(row.original)}>Edit</Button>
                <Button variant={row.original.status === 'suspended' ? 'accent' : 'danger'} disabled={save.isPending} onClick={() => toggle(row.original)}>
                  {row.original.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                </Button>
              </div>
            ),
          },
        ]}
      />
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={setPage} />}
      {editing && <EditBrand brand={editing} onClose={close} />}
    </>
  );
}
