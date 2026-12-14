'use client';
import Link from 'next/link';
import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from 'react';
import { operation } from './actions';
export default function ActionForm({
  children,
  label = 'Save',
  kind,
  submit = operation,
  className = 'op-form',
  cancelHref,
  extraActions,
  confirmMessage,
  iconClass,
}: {
  children: ReactNode;
  label?: string;
  kind: string;
  submit?: typeof operation;
  className?: string;
  cancelHref?: string;
  extraActions?: ReactNode;
  confirmMessage?: string;
  iconClass?: string;
}) {
  const [state, action, pending] = useActionState(submit, {});
  const formRef = useRef<HTMLFormElement>(null);
  const invalidScheduled = useRef(false);
  function revealField(field: HTMLElement) {
    field.focus({ preventScroll: true });
    field.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
  }
  useEffect(() => {
    if (!state.error || !state.field || !formRef.current) return;
    const field = formRef.current.elements.namedItem(state.field);
    if (field instanceof HTMLElement) revealField(field);
  }, [state.error, state.field]);
  function handleInvalid(event: FormEvent<HTMLFormElement>) {
    if (invalidScheduled.current || !(event.target instanceof HTMLElement)) return;
    invalidScheduled.current = true;
    const field = event.target;
    window.setTimeout(() => {
      revealField(field);
      invalidScheduled.current = false;
    }, 0);
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (confirmMessage && !window.confirm(confirmMessage)) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    const form = event.currentTarget;
    startTransition(() => action(new FormData(form)));
  }
  return (
    <form ref={formRef} action={action} className={className} onSubmit={handleSubmit} onInvalid={handleInvalid}>
      <input type="hidden" name="kind" value={kind} />
      <fieldset disabled={pending}>{children}</fieldset>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.ok && <p className="notice" role="status">{state.message}</p>}
      <div className="page-form-actions">
        {extraActions}
        {cancelHref && <Link className="button-link secondary" href={cancelHref}>Cancel</Link>}
        <button disabled={pending} aria-label={iconClass ? pending ? `${label} in progress` : label : undefined} title={iconClass ? label : undefined}>
          {iconClass ? <><i className={iconClass} aria-hidden="true" /><span className="visually-hidden">{pending ? `${label} in progress` : label}</span></> : pending ? 'Saving…' : label}
        </button>
      </div>
    </form>
  );
}
