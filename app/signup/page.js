import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth.js';
import { SignupForm } from '@/components/forms.js';

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect('/feed');

  return (
    <div>
      <h1>Create your account</h1>
      <p className="lead" style={{ marginBottom: 22 }}>
        Just your name, email and a password. You can add your skills next.
      </p>
      <SignupForm />
      <p className="muted" style={{ marginTop: 18 }}>
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </div>
  );
}
