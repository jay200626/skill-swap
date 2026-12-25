import { redirect } from 'next/navigation';
import db from '@/lib/db.js';
import { getCurrentUser } from '@/lib/auth.js';
import { SkillsForm } from '@/components/forms.js';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const rows = db
    .prepare('SELECT name, kind FROM skills WHERE user_id = ? ORDER BY id')
    .all(user.id);
  const teach = rows.filter((r) => r.kind === 'teach').map((r) => r.name);
  const learn = rows.filter((r) => r.kind === 'learn').map((r) => r.name);

  return (
    <div>
      <h1>Your profile</h1>
      <p className="lead" style={{ marginBottom: 22 }}>
        {user.name} &middot; {user.email}
      </p>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Your skills</h2>
        <p className="muted" style={{ marginBottom: 18 }}>
          Add up to 3 skills you can teach and up to 3 you want to learn. Clear, simple names
          work best, like &quot;Guitar&quot; or &quot;Video editing&quot;.
        </p>
        <SkillsForm teach={teach} learn={learn} />
      </div>
    </div>
  );
}
