import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { can, date, useGet, useSave, type Me } from '@/lib';
import { Badge, Button, DataTable, Field, Modal, PageHeader, inputClass } from '@/ui';

interface Item {
  id: string;
  kind: 'banner' | 'announcement';
  title: string;
  body: string | null;
  image_url: string | null;
  deep_link: string | null;
  status: 'draft' | 'published';
  sort_order: number;
  starts_at: string | null;
  ends_at: string | null;
}

const schema = z
  .object({
    kind: z.enum(['banner', 'announcement']),
    title: z.string().min(1, 'Title required').max(160),
    body: z.string(),
    image_url: z.string().regex(/^(https:\/\/.+)?$/, 'Must start with https://'),
    deep_link: z.string().regex(/^((https:\/\/|kiyumoo:\/\/|\/(?!\/)).*)?$/, 'Use https://, kiyumoo:// or /path'),
    sort_order: z.number({ message: 'Number required' }).int(),
    starts_at: z.string(),
    ends_at: z.string(),
  })
  .refine(v => !v.starts_at || !v.ends_at || v.ends_at > v.starts_at, { path: ['ends_at'], message: 'Must be after the start' });

const toLocal = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const toIso = (local: string) => (local ? new Date(local).toISOString() : null);

function ItemForm({ item, onClose }: { item: Item | null; onClose: () => void }) {
  const save = useSave();
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: item?.kind ?? 'banner',
      title: item?.title ?? '',
      body: item?.body ?? '',
      image_url: item?.image_url ?? '',
      deep_link: item?.deep_link ?? '',
      sort_order: item?.sort_order ?? 0,
      starts_at: toLocal(item?.starts_at ?? null),
      ends_at: toLocal(item?.ends_at ?? null),
    },
  });
  const submit = handleSubmit(v =>
    save.mutate(
      {
        path: item ? `/admin/cms/${item.id}` : '/admin/cms',
        method: item ? 'PATCH' : 'POST',
        body: {
          ...v,
          body: v.body || null,
          image_url: v.image_url || null,
          deep_link: v.deep_link || null,
          starts_at: toIso(v.starts_at),
          ends_at: toIso(v.ends_at),
        },
      },
      { onSuccess: onClose },
    ),
  );
  return (
    <Modal title={item ? 'Edit content' : 'New content'} onClose={onClose}>
      <form onSubmit={submit}>
        <Field label="Type">
          <select className={inputClass} {...register('kind')}>
            <option value="banner">Banner</option>
            <option value="announcement">Announcement</option>
          </select>
        </Field>
        <Field label="Title" error={errors.title?.message}><input className={inputClass} {...register('title')} /></Field>
        <Field label="Body"><textarea className={inputClass} rows={3} {...register('body')} /></Field>
        <Field label="Image URL" error={errors.image_url?.message}><input className={inputClass} placeholder="https://" {...register('image_url')} /></Field>
        <Field label="Link" error={errors.deep_link?.message}><input className={inputClass} placeholder="/brands/khaadi" {...register('deep_link')} /></Field>
        <Field label="Sort order" error={errors.sort_order?.message}><input className={inputClass} type="number" {...register('sort_order', { valueAsNumber: true })} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Starts (optional)"><input className={inputClass} type="datetime-local" {...register('starts_at')} /></Field>
          <Field label="Ends (optional)" error={errors.ends_at?.message}><input className={inputClass} type="datetime-local" {...register('ends_at')} /></Field>
        </div>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={save.isPending}>Save</Button>
        </div>
      </form>
    </Modal>
  );
}

export function Cms({ me }: { me: Me }) {
  const { data, isLoading, error } = useGet<Item[]>('/admin/cms');
  const [editing, setEditing] = useState<Item | 'new' | null>(null);
  const close = useCallback(() => setEditing(null), []);
  const save = useSave();

  return (
    <>
      <PageHeader title="CMS">
        {can(me, 'cms:create') && <Button variant="primary" onClick={() => setEditing('new')}><Plus size={16} />New content</Button>}
      </PageHeader>
      <DataTable
        data={data ?? []}
        loading={isLoading}
        error={error}
        columns={[
          { header: 'Title', accessorKey: 'title' },
          { header: 'Type', accessorKey: 'kind' },
          { header: 'Status', cell: ({ row }) => <Badge>{row.original.status}</Badge> },
          { header: 'Order', accessorKey: 'sort_order' },
          { header: 'Schedule', cell: ({ row }) => `${row.original.starts_at ? date(row.original.starts_at) : 'Now'} → ${row.original.ends_at ? date(row.original.ends_at) : 'No end'}` },
          {
            header: '',
            id: 'actions',
            cell: ({ row }) => (
              <div className="flex justify-end gap-2">
                {can(me, 'cms:update') && (
                  <>
                    <Button variant={row.original.status === 'draft' ? 'accent' : 'outline'} disabled={save.isPending} onClick={() => save.mutate({ path: `/admin/cms/${row.original.id}`, method: 'PATCH', body: { status: row.original.status === 'draft' ? 'published' : 'draft' } })}>
                      {row.original.status === 'draft' ? 'Publish' : 'Unpublish'}
                    </Button>
                    <Button onClick={() => setEditing(row.original)}>Edit</Button>
                  </>
                )}
                {can(me, 'cms:delete') && (
                  <Button variant="danger" disabled={save.isPending} onClick={() => window.confirm(`Delete "${row.original.title}"?`) && save.mutate({ path: `/admin/cms/${row.original.id}`, method: 'DELETE' })}>Delete</Button>
                )}
              </div>
            ),
          },
        ]}
      />
      {editing && <ItemForm item={editing === 'new' ? null : editing} onClose={close} />}
    </>
  );
}
