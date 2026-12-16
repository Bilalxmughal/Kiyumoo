import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api, useSession } from '@/lib';
import { Button, Field, inputClass } from '@/ui';

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(1, 'Password required'),
});

export function Login() {
  const setToken = useSession(s => s.setToken);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const submit = handleSubmit(async values => {
    setError(null);
    try {
      const res = await api<{ access_token: string }>('/auth/login', 'POST', values);
      setToken(res.access_token);
    } catch (e) {
      setError((e as Error).message);
    }
  });

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6">
        <h1 className="mb-1 text-xl font-semibold">Kiyumoo Admin</h1>
        <p className="mb-5 text-sm text-neutral-500">Sign in with your admin account.</p>
        <Field label="Email" error={formState.errors.email?.message}>
          <input className={inputClass} type="email" autoComplete="username" {...register('email')} />
        </Field>
        <Field label="Password" error={formState.errors.password?.message}>
          <input className={inputClass} type="password" autoComplete="current-password" {...register('password')} />
        </Field>
        {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
        <Button type="submit" variant="primary" className="w-full justify-center" disabled={formState.isSubmitting}>
          Sign in
        </Button>
      </form>
    </div>
  );
}
