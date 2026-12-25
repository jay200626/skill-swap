// Seed the database with example users so matching can be seen right away.
// Run with: npm run seed  (this clears all existing users, skills and requests)
import db from '../lib/db.js';
import { hashPassword } from '../lib/password.js';

const PASSWORD = 'password123';
const passwordHash = hashPassword(PASSWORD);

const users = [
  {
    name: 'Alice',
    email: 'alice@example.com',
    teach: ['Guitar', 'Spanish'],
    learn: ['Video editing', 'Cooking'],
  },
  {
    name: 'Ben',
    email: 'ben@example.com',
    teach: ['Video editing', 'Cooking'],
    learn: ['Guitar', 'Yoga'],
  },
  {
    name: 'Carol',
    email: 'carol@example.com',
    teach: ['Yoga'],
    learn: ['Guitar'],
  },
  {
    name: 'Dave',
    email: 'dave@example.com',
    teach: ['Photography'],
    learn: ['Spanish'],
  },
];

const run = db.transaction(() => {
  db.prepare('DELETE FROM requests').run();
  db.prepare('DELETE FROM skills').run();
  db.prepare('DELETE FROM sessions').run();
  db.prepare('DELETE FROM users').run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('users', 'skills', 'requests')").run();

  const insertUser = db.prepare(
    'INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)'
  );
  const insertSkill = db.prepare(
    'INSERT INTO skills (user_id, name, kind) VALUES (?, ?, ?)'
  );

  const ids = {};
  for (const user of users) {
    const result = insertUser.run(user.name, user.email, passwordHash, Date.now());
    const id = Number(result.lastInsertRowid);
    ids[user.email] = id;
    for (const skill of user.teach) insertSkill.run(id, skill, 'teach');
    for (const skill of user.learn) insertSkill.run(id, skill, 'learn');
  }

  // One pending request from Carol to Alice so the Requests page is not empty.
  db.prepare(
    `INSERT INTO requests (from_user_id, to_user_id, note, proposed_time, status, created_at)
     VALUES (?, ?, ?, ?, 'pending', ?)`
  ).run(
    ids['carol@example.com'],
    ids['alice@example.com'],
    'Hi Alice! I would love to trade a yoga lesson for a guitar lesson. Does Saturday work?',
    '2027-01-09T10:00',
    Date.now()
  );
});

run();

console.log('Seed done. Example accounts (password for all: ' + PASSWORD + '):');
for (const user of users) {
  console.log(`  ${user.email}  teaches: ${user.teach.join(', ')} | wants: ${user.learn.join(', ')}`);
}
console.log('');
console.log('Log in as alice@example.com to see Ben as a full match.');
console.log('Carol and Dave show up as partial matches for Alice.');
