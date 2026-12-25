function norm(name) {
  return name.trim().toLowerCase();
}

/**
 * Build full and partial matches for one user.
 * Full match: they want a skill I teach AND they teach a skill I want.
 * Partial match: only one of the two directions matches.
 * @param {object} db better-sqlite3 database
 * @param {number} meId
 */
export function findMatches(db, meId) {
  const me = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(meId);
  const mySkills = db.prepare('SELECT name, kind FROM skills WHERE user_id = ?').all(meId);
  const myTeach = mySkills.filter((s) => s.kind === 'teach').map((s) => s.name);
  const myLearn = mySkills.filter((s) => s.kind === 'learn').map((s) => s.name);

  const others = db.prepare('SELECT id, name FROM users WHERE id != ?').all(meId);
  const allSkills = db
    .prepare('SELECT user_id, name, kind FROM skills WHERE user_id != ?')
    .all(meId);
  const pending = db
    .prepare(
      `SELECT from_user_id, to_user_id FROM requests
       WHERE status = 'pending' AND (from_user_id = ? OR to_user_id = ?)`
    )
    .all(meId, meId);

  const myTeachSet = new Map(myTeach.map((n) => [norm(n), n]));
  const myLearnSet = new Map(myLearn.map((n) => [norm(n), n]));

  const full = [];
  const partial = [];

  for (const other of others) {
    const rows = allSkills.filter((s) => s.user_id === other.id);
    const theirTeach = rows.filter((s) => s.kind === 'teach').map((s) => s.name);
    const theirLearn = rows.filter((s) => s.kind === 'learn').map((s) => s.name);

    // I teach X and they want X.
    const iTeachTheyLearn = theirLearn
      .filter((n) => myTeachSet.has(norm(n)))
      .map((n) => ({ mine: myTeachSet.get(norm(n)), theirs: n }));
    // They teach Y and I want Y.
    const theyTeachILearn = theirTeach
      .filter((n) => myLearnSet.has(norm(n)))
      .map((n) => ({ theirs: n, mine: myLearnSet.get(norm(n)) }));

    if (iTeachTheyLearn.length === 0 && theyTeachILearn.length === 0) continue;

    const pendingRow = pending.find(
      (r) =>
        (r.from_user_id === meId && r.to_user_id === other.id) ||
        (r.from_user_id === other.id && r.to_user_id === meId)
    );
    const pendingState = pendingRow
      ? pendingRow.from_user_id === meId
        ? 'sent'
        : 'received'
      : null;

    const match = {
      id: other.id,
      name: other.name,
      teach: theirTeach,
      learn: theirLearn,
      iTeachTheyLearn,
      theyTeachILearn,
      pendingState,
    };

    if (iTeachTheyLearn.length > 0 && theyTeachILearn.length > 0) full.push(match);
    else partial.push(match);
  }

  const byName = (a, b) => a.name.localeCompare(b.name);
  full.sort(byName);
  partial.sort(byName);
  return { me, full, partial };
}

export function matchSentence(match) {
  const parts = [];
  for (const s of match.iTeachTheyLearn) {
    parts.push(`You teach ${s.mine}, they want ${s.theirs}.`);
  }
  for (const s of match.theyTeachILearn) {
    parts.push(`They teach ${s.theirs}, you want ${s.mine}.`);
  }
  return parts.join(' ');
}
