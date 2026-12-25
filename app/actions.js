'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import db from '@/lib/db.js';
import {
  createSession,
  destroySession,
  getCurrentUser,
  hashPassword,
  verifyPassword,
} from '@/lib/auth.js';

function text(formData, key) {
  return String(formData.get(key) || '').trim();
}

export async function signupAction(prevState, formData) {
  const name = text(formData, 'name');
  const email = text(formData, 'email').toLowerCase();
  const password = String(formData.get('password') || '');

  if (!name) return { error: 'Please enter your name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email.' };
  if (password.length < 6) return { error: 'Password must be at least 6 characters.' };

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return { error: 'An account with that email already exists.' };

  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
    .run(name, email, hashPassword(password), Date.now());

  await createSession(Number(result.lastInsertRowid));
  redirect('/profile');
}

export async function loginAction(prevState, formData) {
  const email = text(formData, 'email').toLowerCase();
  const password = String(formData.get('password') || '');

  const user = db.prepare('SELECT id, password_hash FROM users WHERE email = ?').get(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return { error: 'Wrong email or password.' };
  }

  await createSession(user.id);
  redirect('/feed');
}

export async function logoutAction() {
  await destroySession();
  redirect('/');
}

export async function saveSkillsAction(prevState, formData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const clean = (prefix) => {
    const out = [];
    for (let i = 0; i < 3; i++) {
      const value = text(formData, `${prefix}_${i}`);
      if (!value) continue;
      const key = value.toLowerCase();
      if (out.some((v) => v.toLowerCase() === key)) continue;
      out.push(value);
    }
    return out;
  };

  const teach = clean('teach');
  const learn = clean('learn');

  const save = db.transaction(() => {
    db.prepare('DELETE FROM skills WHERE user_id = ?').run(user.id);
    const insert = db.prepare('INSERT INTO skills (user_id, name, kind) VALUES (?, ?, ?)');
    for (const name of teach) insert.run(user.id, name, 'teach');
    for (const name of learn) insert.run(user.id, name, 'learn');
  });
  save();

  revalidatePath('/feed');
  revalidatePath('/profile');
  return { error: null, saved: true };
}

export async function sendRequestAction(prevState, formData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const toUserId = Number(formData.get('toUserId'));
  const note = text(formData, 'note');
  const proposedTime = text(formData, 'proposedTime');

  if (!toUserId || toUserId === user.id) return { error: 'That request is not valid.' };
  const target = db.prepare('SELECT id FROM users WHERE id = ?').get(toUserId);
  if (!target) return { error: 'That person no longer exists.' };
  if (!note) return { error: 'Please add a short note.' };
  if (!proposedTime) return { error: 'Please pick a proposed time.' };

  const existing = db
    .prepare(
      `SELECT id FROM requests
       WHERE status = 'pending'
         AND ((from_user_id = ? AND to_user_id = ?) OR (from_user_id = ? AND to_user_id = ?))`
    )
    .get(user.id, toUserId, toUserId, user.id);
  if (existing) return { error: 'There is already a pending request between you two.' };

  db.prepare(
    `INSERT INTO requests (from_user_id, to_user_id, note, proposed_time, status, created_at)
     VALUES (?, ?, ?, ?, 'pending', ?)`
  ).run(user.id, toUserId, note, proposedTime, Date.now());

  revalidatePath('/feed');
  revalidatePath('/requests');
  return { error: null, sent: true };
}

export async function respondRequestAction(formData) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const requestId = Number(formData.get('requestId'));
  const decision = text(formData, 'decision');
  if (!['accepted', 'declined'].includes(decision)) return;

  db.prepare(
    `UPDATE requests SET status = ?
     WHERE id = ? AND to_user_id = ? AND status = 'pending'`
  ).run(decision, requestId, user.id);

  revalidatePath('/requests');
  revalidatePath('/feed');
}
