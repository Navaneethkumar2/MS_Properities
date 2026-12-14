'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { customerLogin, changeCustomerPassword } from './actions';
export function CustomerLogin({ changed }: { changed: boolean }) {
  const [state, action, pending] = useActionState(customerLogin, {});
  return (
    <div className="login">
      <section className="customer-login">
        <img className="auth-brand-logo" src="/marketing/nav-logo.webp" alt="MS Properties" />
        <h1>Let&apos;s Login</h1>
        {changed && <p role="status" className="notice">Password changed. Sign in with your new password.</p>}
        <form action={action}>
          <label>
            Email <span className="req-star" aria-hidden="true">*</span>
            <input type="email" name="email" autoComplete="username" placeholder="Enter Your Email" required maxLength={254} />
          </label>
          <label>
            Password <span className="req-star" aria-hidden="true">*</span>
            <input type="password" name="password" autoComplete="current-password" placeholder="Enter Your Password" required maxLength={128} />
          </label>
          {state.error && <p role="alert" className="error">{state.error}</p>}
          <button disabled={pending}>{pending ? 'Signing in…' : 'LOGIN'}</button>
        </form>
        <div className="auth-links">
          <Link href="/">Super-admin sign in</Link>
          <span aria-hidden="true">·</span>
          <Link href="/team">Team sign in</Link>
        </div>
      </section>
    </div>
  );
}
export function PasswordForm() {
  const [state, action, pending] = useActionState(changeCustomerPassword, {});
  return <details className="password-panel"><summary>Change password</summary><form action={action}><label>Current password<input required type="password" name="currentPassword" autoComplete="current-password" maxLength={128} /></label><label>New password<input required type="password" name="newPassword" autoComplete="new-password" minLength={12} maxLength={128} /></label><label>Confirm new password<input required type="password" name="confirmPassword" autoComplete="new-password" minLength={12} maxLength={128} /></label><p className="hint">Use 12–128 characters. Changing your password signs you out on all devices.</p>{state.error && <p role="alert" className="error">{state.error}</p>}<button disabled={pending}>{pending ? 'Saving…' : 'Change password'}</button></form></details>;
}
