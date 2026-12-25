import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth.js';

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) redirect('/feed');

  return (
    <div className="hero">
      <span className="badge badge-full">One skill for one skill</span>
      <h1 style={{ marginTop: 12 }}>Teach something. Learn something. No money needed.</h1>
      <p className="lead">
        Skill Swap matches people who can teach each other. You teach guitar, they teach video
        editing. Both of you get a lesson, and nobody pays.
      </p>
      <div className="actions">
        <Link href="/signup" className="btn">
          Create your account
        </Link>
        <Link href="/login" className="btn btn-light">
          Log in
        </Link>
      </div>

      <div className="steps">
        <div className="card">
          <h3>1. Add your skills</h3>
          <p>List up to 3 things you can teach and up to 3 things you want to learn.</p>
        </div>
        <div className="card">
          <h3>2. See your matches</h3>
          <p>We show people who want what you teach and teach what you want.</p>
        </div>
        <div className="card">
          <h3>3. Swap</h3>
          <p>Send a swap request with a note and a time. When they accept, you get their email.</p>
        </div>
      </div>
    </div>
  );
}
