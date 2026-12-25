import { redirect } from 'next/navigation';
import db from '@/lib/db.js';
import { getCurrentUser } from '@/lib/auth.js';
import { respondRequestAction } from '@/app/actions.js';

function formatTime(value) {
  if (!value) return 'No time set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function StatusBadge({ status }) {
  return <span className={`badge badge-${status}`}>{status[0].toUpperCase() + status.slice(1)}</span>;
}

function ReceivedCard({ request }) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>{request.from_name}</h3>
        <StatusBadge status={request.status} />
      </div>
      <p style={{ marginBottom: 4 }}>
        <strong>Proposed time:</strong> {formatTime(request.proposed_time)}
      </p>
      <p className="muted" style={{ marginBottom: 0 }}>
        &ldquo;{request.note}&rdquo;
      </p>

      {request.status === 'pending' && (
        <div className="request-actions">
          <form action={respondRequestAction} className="inline-form">
            <input type="hidden" name="requestId" value={request.id} />
            <input type="hidden" name="decision" value="accepted" />
            <button className="btn btn-sm" type="submit">
              Accept
            </button>
          </form>
          <form action={respondRequestAction} className="inline-form">
            <input type="hidden" name="requestId" value={request.id} />
            <input type="hidden" name="decision" value="declined" />
            <button className="btn btn-danger btn-sm" type="submit">
              Decline
            </button>
          </form>
        </div>
      )}

      {request.status === 'accepted' && (
        <div className="contact">
          Accepted! Email {request.from_name} at{' '}
          <a href={`mailto:${request.from_email}`}>{request.from_email}</a> to set up the lesson.
        </div>
      )}
    </div>
  );
}

function SentCard({ request }) {
  return (
    <div className="card">
      <div className="card-head">
        <h3>To {request.to_name}</h3>
        <StatusBadge status={request.status} />
      </div>
      <p style={{ marginBottom: 4 }}>
        <strong>Proposed time:</strong> {formatTime(request.proposed_time)}
      </p>
      <p className="muted" style={{ marginBottom: 0 }}>
        &ldquo;{request.note}&rdquo;
      </p>

      {request.status === 'accepted' && (
        <div className="contact">
          Accepted! Email {request.to_name} at{' '}
          <a href={`mailto:${request.to_email}`}>{request.to_email}</a> to set up the lesson.
        </div>
      )}
      {request.status === 'pending' && (
        <p className="route">Waiting for {request.to_name} to answer.</p>
      )}
      {request.status === 'declined' && (
        <p className="route">{request.to_name} declined this request.</p>
      )}
    </div>
  );
}

export default async function RequestsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const received = db
    .prepare(
      `SELECT r.id, r.note, r.proposed_time, r.status, r.created_at,
              u.name AS from_name, u.email AS from_email
       FROM requests r JOIN users u ON u.id = r.from_user_id
       WHERE r.to_user_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(user.id);

  const sent = db
    .prepare(
      `SELECT r.id, r.note, r.proposed_time, r.status, r.created_at,
              u.name AS to_name, u.email AS to_email
       FROM requests r JOIN users u ON u.id = r.to_user_id
       WHERE r.from_user_id = ?
       ORDER BY r.created_at DESC`
    )
    .all(user.id);

  return (
    <div>
      <h1>Swap requests</h1>
      <p className="lead">Requests you received and requests you sent.</p>

      <h2>Received ({received.length})</h2>
      {received.length === 0 ? (
        <div className="empty">No requests yet. When someone sends you one, it shows up here.</div>
      ) : (
        received.map((r) => <ReceivedCard key={r.id} request={r} />)
      )}

      <h2>Sent ({sent.length})</h2>
      {sent.length === 0 ? (
        <div className="empty">You have not sent any requests yet. Find a match on the Matches page.</div>
      ) : (
        sent.map((r) => <SentCard key={r.id} request={r} />)
      )}
    </div>
  );
}
