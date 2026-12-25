import Link from 'next/link';
import { redirect } from 'next/navigation';
import db from '@/lib/db.js';
import { getCurrentUser } from '@/lib/auth.js';
import { findMatches, matchSentence } from '@/lib/match.js';
import { RequestForm } from '@/components/forms.js';

function MatchCard({ match, full }) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>{match.name}</h3>
        <span className={`badge ${full ? 'badge-full' : 'badge-partial'}`}>
          {full ? 'Full match' : 'Partial match'}
        </span>
      </div>

      <div className="match-line">{matchSentence(match)}</div>

      <div className="skills">
        <span className="tiny" style={{ marginRight: 2 }}>
          Teaches:
        </span>
        {match.teach.map((s) => (
          <span key={s} className="chip chip-teach">
            {s}
          </span>
        ))}
      </div>
      <div className="skills">
        <span className="tiny" style={{ marginRight: 2 }}>
          Wants to learn:
        </span>
        {match.learn.map((s) => (
          <span key={s} className="chip">
            {s}
          </span>
        ))}
      </div>

      {match.pendingState === 'sent' && (
        <p className="route">You already sent them a swap request. Wait for their answer.</p>
      )}
      {match.pendingState === 'received' && (
        <p className="route">
          They sent you a swap request. <Link href="/requests">Answer it here</Link>.
        </p>
      )}
      {!match.pendingState && (
        <details className="request-box">
          <summary>Swap request</summary>
          <RequestForm toUserId={match.id} toName={match.name} />
        </details>
      )}
    </div>
  );
}

export default async function FeedPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const mySkills = db
    .prepare("SELECT COUNT(*) AS count FROM skills WHERE user_id = ?")
    .get(user.id);
  const { full, partial } = findMatches(db, user.id);

  if (mySkills.count === 0 || (full.length === 0 && partial.length === 0)) {
    return (
      <div>
        <h1>Your matches</h1>
        {mySkills.count === 0 ? (
          <div className="empty" style={{ marginTop: 20 }}>
            <p style={{ marginBottom: 12 }}>
              You have not added any skills yet. Add what you can teach and what you want to
              learn to see matches.
            </p>
            <Link href="/profile" className="btn">
              Add your skills
            </Link>
          </div>
        ) : (
          <div className="empty" style={{ marginTop: 20 }}>
            <p style={{ marginBottom: 12 }}>
              No matches yet. More people are joining, so check back soon. You can also add
              another skill to your profile.
            </p>
            <Link href="/profile" className="btn btn-light">
              Update your skills
            </Link>
          </div>
        )}
        <div className="card" style={{ marginTop: 26 }}>
          <strong>Tip</strong>
          <p className="tiny" style={{ margin: '6px 0 0' }}>
            Run <code>npm run seed</code> to add example users and see matching right away.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Your matches</h1>
      <p className="lead">
        People who want to learn what you teach, and teach what you want to learn.
      </p>

      <h2>Full matches ({full.length})</h2>
      {full.length === 0 ? (
        <div className="empty">No full matches yet.</div>
      ) : (
        full.map((m) => <MatchCard key={m.id} match={m} full />)
      )}

      <h2>Partial matches ({partial.length})</h2>
      <p className="muted" style={{ marginTop: -6 }}>
        You match on one skill only. You can still send a swap request and work out the rest.
      </p>
      {partial.length === 0 ? (
        <div className="empty">No partial matches yet.</div>
      ) : (
        partial.map((m) => <MatchCard key={m.id} match={m} full={false} />)
      )}
    </div>
  );
}
