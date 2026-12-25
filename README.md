# Skill Swap

A simple web app where people teach each other skills, one for one. You teach guitar, someone else teaches video editing. Both people get a lesson, and nobody pays money.

![Skill Swap home page](docs/screenshots/home.png)

## The idea

Most people have a skill they can share and a skill they want to learn. Skill Swap connects the two.

1. You add up to 3 skills you can teach and up to 3 skills you want to learn.
2. The app finds people who want to learn what you teach **and** teach what you want to learn.
3. You send a swap request with a short note and a proposed time.
4. When the other person accepts, both of you see each other's email and set up the lesson.

## What it does

- **Sign up and log in** with just a name, email and password.
- **Profile** with up to 3 "I can teach" skills and up to 3 "I want to learn" skills.
- **Matches page** with two lists:
  - **Full matches**: both directions match. Each card explains the match in plain words, for example: "You teach Guitar, they want Guitar. They teach Video editing, you want Video editing."
  - **Partial matches**: only one direction matches. You can still send a request.
- **Swap requests**: a note and a proposed time. The other person can accept or decline. When accepted, both people see each other's email. You cannot send a second request while one is pending.
- **Requests page**: all received and sent requests with their status (pending, accepted or declined).

| Matches | Requests |
| --- | --- |
| ![Matches page for Alice](docs/screenshots/matches.png) | ![Requests page for Alice](docs/screenshots/requests.png) |

## How matching works

Skills are saved as plain text, like "Guitar" or "Video editing". The app compares them with no regard to capital letters or extra spaces.

For each other user, the app checks two things:

- Do they want to learn a skill I teach? (`their learn` matches `my teach`)
- Do they teach a skill I want to learn? (`their teach` matches `my learn`)

If both are true, the person is a **full match**. If only one is true, the person is a **partial match**. If neither is true, the person is not shown.

The matching logic is small and lives in one file: [`lib/match.js`](lib/match.js).

## Tech stack

- **Next.js 15** (App Router, React 19, server actions) for the pages and server logic
- **SQLite** through `better-sqlite3`, stored in a local file: `data/skillswap.db`
- **Node `crypto.scrypt`** for password hashing, plus cookie-based sessions
- Plain CSS, no UI library

There is no database server and no outside service to sign up for.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run seed
npm run dev
```

Open http://localhost:3000.

Other commands:

```bash
npm run build   # production build
npm run start   # run the production build
npm run seed    # reset the database and add example users again
```

`npm run seed` clears existing users, skills and requests, then adds the example accounts below.

## Example accounts

All example accounts use the password `password123`.

| Email | Teaches | Wants to learn |
| --- | --- | --- |
| alice@example.com | Guitar, Spanish | Video editing, Cooking |
| ben@example.com | Video editing, Cooking | Guitar, Yoga |
| carol@example.com | Yoga | Guitar |
| dave@example.com | Photography | Spanish |

Log in as `alice@example.com` to see matching right away:

- **Full match:** Ben. Alice teaches Guitar and Ben wants Guitar. Ben teaches Video editing and Alice wants Video editing.
- **Partial matches:** Carol (wants Guitar) and Dave (wants Spanish).
- **Received request:** Carol already sent Alice a pending request.

## Try the full flow

1. Log in as `alice@example.com` (password `password123`).
2. On **Matches**, find Ben under Full matches. Click **Swap request**, write a note, pick a time, and send it.
3. Log out. Log in as `ben@example.com`.
4. Open **Requests**. Find Alice's request under Received. Click **Accept**.
5. Both Alice and Ben now see each other's email on the accepted request.

## Project structure

```
app/                 pages and server actions
  actions.js         sign up, log in, save skills, send and answer requests
  feed/              matches page
  profile/           skills editor
  requests/          received and sent requests
  login/ signup/     account pages
components/forms.js  forms that call the server actions
lib/
  db.js              database connection and table setup
  auth.js            sessions and current user
  password.js        password hashing and checking
  match.js           matching logic
scripts/seed.js      example users and one example request
docs/screenshots/    images for this README
```

## Scope of this first version

This is a small first version, built to be finished in a weekend. It leaves out payments, in-app chat, profile pictures, admin pages and video calls. After a request is accepted, people use email to set up the lesson.

Possible next steps:

- Simple in-app messages after a request is accepted
- A "decline reason" or a way to send a new request after a decline
- Reports or blocking, to keep the community safe
- Deploying to a host with a persistent disk for the SQLite file, or moving to a hosted database
