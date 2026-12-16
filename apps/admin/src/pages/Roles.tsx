import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useGet, useSave } from '@/lib';
import { Button, DataTable, Field, Modal, PageHeader, inputClass } from '@/ui';

interface Role {
  id: string;
  name: string;
  description: string | null;
  permissions: string[];
}

interface Form {
  name: string;
  description: string;
  permissions: string[];
}

function RoleForm({ role, onClose }: { role: Role | null; onClose: () => void }) {
  const all = useGet<string[]>('/admin/permissions');
  const save = useSave();
  const { register, handleSubmit } = useForm<Form>({
    defaultValues: { name: role?.name ?? '', description: role?.description ?? '', permissions: role?.permissions ?? [] },
  });
  const submit = handleSubmit(v =>
    save.mutate(
      { path: role ? `/admin/roles/${role.id}` : '/admin/roles', method: role ? 'PATCH' : 'POST', body: { ...v, permissions: v.permissions || [] } },
      { onSuccess: onClose },
    ),
  );
  return (
    <Modal title={role ? `Edit ${role.name}` : 'New role'} onClose={onClose}>
      {all.data ? (
        <form onSubmit={submit}>
          <Field label="Name"><input className={inputClass} required minLength={2} {...register('name')} /></Field>
          <Field label="Description"><input className={inputClass} {...register('description')} /></Field>
          <p className="mb-2 text-sm font-medium">Permissions</p>
          <div className="mb-4 grid gap-1.5 sm:grid-cols-2">
            {all.data.map(p => (
              <label key={p} className="flex items-center gap-2 text-sm">
                <input type="checkbox" value={p} {...register('permissions')} /> {p}
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={save.isPending}>Save</Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-neutral-500">{all.error?.message ?? 'Loading…'}</p>
      )}
    </Modal>
  );
}

export function Roles() {
  const { data, isLoading, error } = useGet<Role[]>('/admin/roles');
  const [editing, setEditing] = useState<Role | 'new' | null>(null);
  const close = useCallback(() => setEditing(null), []);
  const save = useSave();

  return (
    <>
      <PageHeader title="Roles">
        <Button variant="primary" onClick={() => setEditing('new')}><Plus size={16} />New role</Button>
      </PageHeader>
      <DataTable
        data={data ?? []}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'Role', accessorKey: 'name' },
          { header: 'Description', cell: ({ row }) => row.original.description || '—' },
          {
            header: 'Permissions',
            cell: ({ row }) => <span className="text-xs text-neutral-600">{row.original.permissions.join(', ') || 'None'}</span>,
          },
          {
            header: '',
            id: 'actions',
            cell: ({ row }) => (
              <div className="flex justify-end gap-2">
                <Button onClick={() => setEditing(row.original)}>Edit</Button>
                <Button variant="danger" disabled={save.isPending} onClick={() => window.confirm(`Delete role "${row.original.name}"?`) && save.mutate({ path: `/admin/roles/${row.original.id}`, method: 'DELETE' })}>Delete</Button>
              </div>
            ),
          },
        ]}
      />
      {editing && <RoleForm role={editing === 'new' ? null : editing} onClose={close} />}
    </>
  );
}
