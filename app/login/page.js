import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth.js';
import { LoginForm } from '@/components/forms.js';

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect('/feed');

  return (
    <div>
      <h1>Log in</h1>
      <p className="lead" style={{ marginBottom: 22 }}>
        Welcome back. Pick up where you left off.
      </p>
      <LoginForm />
      <p className="muted" style={{ marginTop: 18 }}>
        New here? <Link href="/signup">Create an account</Link>
      </p>
      <div className="card" style={{ marginTop: 26, maxWidth: 440 }}>
        <strong>Demo accounts</strong>
        <p className="tiny" style={{ marginTop: 6, marginBottom: 0 }}>
          If you ran the seed script, log in as <code>alice@example.com</code> with password{' '}
          <code>password123</code> to see matches right away.
        </p>
      </div>
    </div>
  );
}
