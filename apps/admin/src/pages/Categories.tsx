import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { can, useGet, useSave, type Me } from '@/lib';
import { Button, DataTable, Field, Modal, PageHeader, inputClass } from '@/ui';

interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sort_order: number;
}

const schema = z.object({
  name: z.string().min(1, 'Name required'),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Lowercase letters, numbers and hyphens'),
  parent_id: z.string(),
  sort_order: z.number({ message: 'Number required' }).int(),
});

function CategoryForm({ category, all, onClose }: { category: Category | null; all: Category[]; onClose: () => void }) {
  const save = useSave();
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      parent_id: category?.parent_id ?? '',
      sort_order: category?.sort_order ?? 0,
    },
  });
  const submit = handleSubmit(v =>
    save.mutate(
      {
        path: category ? `/admin/categories/${category.id}` : '/admin/categories',
        method: category ? 'PATCH' : 'POST',
        body: { ...v, parent_id: v.parent_id || null },
      },
      { onSuccess: onClose },
    ),
  );
  return (
    <Modal title={category ? `Edit ${category.name}` : 'New category'} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Name" error={errors.name?.message}><input className={inputClass} {...register('name')} /></Field>
        <Field label="Slug" error={errors.slug?.message}><input className={inputClass} {...register('slug')} /></Field>
        <Field label="Parent">
          <select className={inputClass} {...register('parent_id')}>
            <option value="">None (top level)</option>
            {all.filter(c => c.id !== category?.id).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Sort order" error={errors.sort_order?.message}><input className={inputClass} type="number" {...register('sort_order', { valueAsNumber: true })} /></Field>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>Save</Button>
        </div>
      </form>
    </Modal>
  );
}

export function Categories({ me }: { me: Me }) {
  const { data, isLoading, error } = useGet<Category[]>('/admin/categories');
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const close = useCallback(() => setEditing(null), []);
  const save = useSave();
  const all = data ?? [];

  return (
    <>
      <PageHeader title="Categories">
        {can(me, 'categories:create') && <Button variant="primary" onClick={() => setEditing('new')}><Plus size={16} />New category</Button>}
      </PageHeader>
      <DataTable
        data={all}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'Name', accessorKey: 'name' },
          { header: 'Slug', accessorKey: 'slug' },
          { header: 'Parent', cell: ({ row }) => all.find(c => c.id === row.original.parent_id)?.name ?? '—' },
          { header: 'Order', accessorKey: 'sort_order' },
          {
            header: '',
            id: 'actions',
            cell: ({ row }) => (
              <div className="flex justify-end gap-2">
                {can(me, 'categories:update') && <Button onClick={() => setEditing(row.original)}>Edit</Button>}
                {can(me, 'categories:delete') && (
                  <Button variant="danger" disabled={save.isPending} onClick={() => window.confirm(`Delete ${row.original.name}? Its products become uncategorised.`) && save.mutate({ path: `/admin/categories/${row.original.id}`, method: 'DELETE' })}>Delete</Button>
                )}
              </div>
            ),
          },
        ]}
      />
      {editing && <CategoryForm category={editing === 'new' ? null : editing} all={all} onClose={close} />}
    </>
  );
}
