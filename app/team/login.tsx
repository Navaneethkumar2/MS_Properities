'use client';
import { useActionState } from 'react';
import { teamLogin } from './actions';
import Link from 'next/link';
export default function TeamLogin() {
  const [state, action, pending] = useActionState(teamLogin, {});
  return (
    <main className="login">
      <section className="customer-login">
        <img className="auth-brand-logo" src="/marketing/nav-logo.webp" alt="MS Properties" />
        <h1>Let&apos;s Login</h1>
        <form action={action}>
          <label>
            Agent Code/Mobile <span className="req-star" aria-hidden="true">*</span>
            <input name="identifier" autoComplete="username" placeholder="Enter Your Agent Code/Mobile Number" required />
          </label>
          <label>
            Password <span className="req-star" aria-hidden="true">*</span>
            <input name="password" type="password" autoComplete="current-password" placeholder="Enter Your Password" required />
          </label>
          {state.error && <p className="error" role="alert">{state.error}</p>}
          <button disabled={pending}>{pending ? 'Signing in…' : 'LOGIN'}</button>
        </form>
        <div className="auth-links">
          <Link href="/">Super Admin</Link>
          <span aria-hidden="true">·</span>
          <Link href="/customer">Customer portal</Link>
        </div>
      </section>
    </main>
  );
}
