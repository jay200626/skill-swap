'use client';

import { useActionState } from 'react';
import {
  loginAction,
  saveSkillsAction,
  sendRequestAction,
  signupAction,
} from '@/app/actions.js';

export function SignupForm() {
  const [state, action, pending] = useActionState(signupAction, {});
  return (
    <form action={action} className="form">
      {state?.error && <div className="error">{state.error}</div>}
      <div className="field">
        <label htmlFor="name">Name</label>
        <input id="name" name="name" type="text" required autoComplete="name" placeholder="Alex" />
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="alex@example.com"
        />
        <span className="hint">We only show your email to someone after you accept their swap.</span>
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={6}
          autoComplete="new-password"
          placeholder="At least 6 characters"
        />
      </div>
      <button className="btn" type="submit" disabled={pending} style={{ alignSelf: 'flex-start' }}>
        {pending ? 'Creating account...' : 'Sign up'}
      </button>
    </form>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {});
  return (
    <form action={action} className="form">
      {state?.error && <div className="error">{state.error}</div>}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      <button className="btn" type="submit" disabled={pending} style={{ alignSelf: 'flex-start' }}>
        {pending ? 'Logging in...' : 'Log in'}
      </button>
    </form>
  );
}

export function SkillsForm({ teach, learn }) {
  const [state, action, pending] = useActionState(saveSkillsAction, {});
  const teachSlots = [0, 1, 2].map((i) => teach[i] || '');
  const learnSlots = [0, 1, 2].map((i) => learn[i] || '');

  return (
    <form action={action} className="form wide">
      {state?.error && <div className="error">{state.error}</div>}
      {state?.saved && <div className="ok">Your skills are saved.</div>}
      <div className="grid-2">
        <div className="field">
          <label>Skills I can teach</label>
          <span className="hint" style={{ marginBottom: 4 }}>
            Up to 3. One skill per box.
          </span>
          <div className="form" style={{ gap: 8 }}>
            {teachSlots.map((value, i) => (
              <input
                key={`teach-${i}`}
                name={`teach_${i}`}
                type="text"
                defaultValue={value}
                placeholder={
                  ['e.g. Guitar', 'e.g. Spanish', 'e.g. Cooking'][i]
                }
                aria-label={`Skill I can teach ${i + 1}`}
              />
            ))}
          </div>
        </div>
        <div className="field">
          <label>Skills I want to learn</label>
          <span className="hint" style={{ marginBottom: 4 }}>
            Up to 3. One skill per box.
          </span>
          <div className="form" style={{ gap: 8 }}>
            {learnSlots.map((value, i) => (
              <input
                key={`learn-${i}`}
                name={`learn_${i}`}
                type="text"
                defaultValue={value}
                placeholder={
                  ['e.g. Video editing', 'e.g. Yoga', 'e.g. Photography'][i]
                }
                aria-label={`Skill I want to learn ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
      <button className="btn" type="submit" disabled={pending} style={{ alignSelf: 'flex-start' }}>
        {pending ? 'Saving...' : 'Save skills'}
      </button>
    </form>
  );
}

export function RequestForm({ toUserId, toName }) {
  const [state, action, pending] = useActionState(sendRequestAction, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="toUserId" value={toUserId} />
      {state?.error && <div className="error">{state.error}</div>}
      {state?.sent && (
        <div className="ok">
          Request sent to {toName}. You can see it under Requests.
        </div>
      )}
      <div className="field">
        <label htmlFor={`note-${toUserId}`}>Short note</label>
        <textarea
          id={`note-${toUserId}`}
          name="note"
          required
          maxLength={500}
          placeholder={`Hi ${toName}, want to swap a lesson?`}
        />
      </div>
      <div className="field">
        <label htmlFor={`time-${toUserId}`}>Proposed time</label>
        <input id={`time-${toUserId}`} name="proposedTime" type="datetime-local" required />
      </div>
      <button className="btn" type="submit" disabled={pending} style={{ alignSelf: 'flex-start' }}>
        {pending ? 'Sending...' : 'Send request'}
      </button>
    </form>
  );
}
