import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useGet } from '@/lib';
import { PageHeader } from '@/ui';

interface Stats {
  brands: { total: number; approved: number; suspended: number };
  products: { total: number; active: number; hidden: number };
  applications: { total: number; pending: number };
  users: number;
  orders: { total: number; gmv_pkr: number };
  signups: { date: string; count: number }[];
}

function Card({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

export function Dashboard() {
  const { data, error } = useGet<Stats>('/admin/dashboard');
  return (
    <>
      <PageHeader title="Dashboard" />
      {error && <p className="text-sm text-red-700">{error.message}</p>}
      {!data && !error && <p className="text-sm text-neutral-500">Loading…</p>}
      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Card label="Brands" value={data.brands.total} hint={`${data.brands.approved} approved, ${data.brands.suspended} suspended`} />
            <Card label="Products" value={data.products.total} hint={`${data.products.active} active, ${data.products.hidden} hidden`} />
            <Card label="Pending applications" value={data.applications.pending} hint={`${data.applications.total} all time`} />
            <Card label="Users" value={data.users} />
            <Card label="Orders" value={data.orders.total} />
            <Card label="GMV" value={`Rs ${(data.orders.gmv_pkr / 100).toLocaleString('en-PK')}`} hint="Excludes cancelled and refunded" />
          </div>
          <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-4">
            <p className="mb-3 text-sm font-medium">New users, last 14 days</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={data.signups}>
                <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} fontSize={12} tickLine={false} />
                <YAxis allowDecimals={false} fontSize={12} width={28} tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="count" name="New users" fill="#27252c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </>
  );
}
