import { useState } from 'react';
import { date, useGet, useSave, type Me, type Page } from '@/lib';
import { Badge, DataTable, PageHeader, Pager, inputClass } from '@/ui';

interface User {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: string;
  created_at: string;
}

interface Role {
  id: string;
  name: string;
}

interface Member {
  user_id: string;
  role_id: string;
}

const mask = (phone: string | null) => (phone ? `••••${phone.slice(-3)}` : '—');

export function Users({ me }: { me: Me }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const params = new URLSearchParams({ page: String(page), ...(search && { search }) });
  const { data, isLoading, error } = useGet<Page<User>>(`/admin/users?${params}`);
  const roles = useGet<Role[]>('/admin/roles', me.superadmin);
  const members = useGet<Member[]>('/admin/members', me.superadmin);
  const save = useSave();

  const assign = (user: User, roleId: string) => {
    const name = roles.data?.find(r => r.id === roleId)?.name;
    const who = user.full_name || user.id;
    if (!window.confirm(roleId ? `Give ${who} the "${name}" admin role?` : `Remove admin access from ${who}?`)) return;
    save.mutate(roleId
      ? { path: `/admin/members/${user.id}`, method: 'PUT', body: { role_id: roleId } }
      : { path: `/admin/members/${user.id}`, method: 'DELETE' });
  };

  return (
    <>
      <PageHeader title="Users">
        <input className={inputClass} placeholder="Search by name" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      </PageHeader>
      <DataTable
        data={data?.items ?? []}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'Name', cell: ({ row }) => row.original.full_name || '—' },
          { header: 'Phone', cell: ({ row }) => mask(row.original.phone) },
          { header: 'Account type', cell: ({ row }) => <Badge>{row.original.role}</Badge> },
          { header: 'Joined', cell: ({ row }) => date(row.original.created_at) },
          ...(me.superadmin ? [{
            header: 'Admin role',
            id: 'admin-role',
            cell: ({ row }: { row: { original: User } }) => row.original.role === 'superadmin' ? 'Full access' : (
              <select
                className={inputClass}
                aria-label={`Admin role for ${row.original.full_name || row.original.id}`}
                value={members.data?.find(m => m.user_id === row.original.id)?.role_id ?? ''}
                disabled={save.isPending || !roles.data || !members.data}
                onChange={e => assign(row.original, e.target.value)}
              >
                <option value="">No admin access</option>
                {roles.data?.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            ),
          }] : []),
        ]}
      />
      {data && <Pager page={data.page} limit={data.limit} total={data.total} onChange={setPage} />}
    </>
  );
}
