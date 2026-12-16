import { useState } from 'react';
import { can, date, useGet, useSave, type Me } from '@/lib';
import { Badge, Button, DataTable, PageHeader, inputClass } from '@/ui';

interface Application {
  id: string;
  brand_name: string;
  city: string | null;
  shopify_domain: string | null;
  status: string;
  created_at: string;
  applicant: { full_name: string | null } | null;
}

export function Applications({ me }: { me: Me }) {
  const [status, setStatus] = useState('pending');
  const { data, isLoading, error } = useGet<Application[]>(`/admin/merchant-applications${status ? `?status=${status}` : ''}`);
  const save = useSave();

  const review = (app: Application, decision: 'approved' | 'rejected') => {
    const note = window.prompt(`${decision === 'approved' ? 'Approve' : 'Reject'} "${app.brand_name}". Reviewer note (optional):`, '');
    if (note === null) return;
    save.mutate({
      path: `/admin/merchant-applications/${app.id}`,
      method: 'PATCH',
      body: { status: decision, ...(note && { reviewer_note: note }) },
    });
  };

  return (
    <>
      <PageHeader title="Merchant applications">
        <select className={inputClass} value={status} onChange={e => setStatus(e.target.value)} aria-label="Status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
      </PageHeader>
      <DataTable
        data={data ?? []}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'Brand', accessorKey: 'brand_name' },
          { header: 'Applicant', cell: ({ row }) => row.original.applicant?.full_name || '—' },
          { header: 'City', cell: ({ row }) => row.original.city || '—' },
          { header: 'Shopify', cell: ({ row }) => row.original.shopify_domain || '—' },
          { header: 'Status', cell: ({ row }) => <Badge>{row.original.status}</Badge> },
          { header: 'Applied', cell: ({ row }) => date(row.original.created_at) },
          {
            header: '',
            id: 'actions',
            cell: ({ row }) => row.original.status === 'pending' && can(me, 'applications:approve') && (
              <div className="flex justify-end gap-2">
                <Button variant="accent" disabled={save.isPending} onClick={() => review(row.original, 'approved')}>Approve</Button>
                <Button variant="danger" disabled={save.isPending} onClick={() => review(row.original, 'rejected')}>Reject</Button>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
