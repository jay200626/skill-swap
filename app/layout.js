import './globals.css';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth.js';
import { logoutAction } from './actions.js';

export const metadata = {
  title: 'Skill Swap',
  description: 'Trade a skill you know for a skill you want to learn.',
};

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href={user ? '/feed' : '/'} className="logo">
              Skill Swap
            </Link>
            <nav className="nav">
              {user ? (
                <>
                  <span className="who">Hi, {user.name}</span>
                  <Link href="/feed">Matches</Link>
                  <Link href="/requests">Requests</Link>
                  <Link href="/profile">Profile</Link>
                  <form action={logoutAction} className="inline-form">
                    <button className="btn btn-light btn-sm" type="submit">
                      Log out
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login">Log in</Link>
                  <Link href="/signup" className="btn btn-sm">
                    Sign up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
