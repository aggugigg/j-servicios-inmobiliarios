'use client';

import { useState } from 'react';
import { API_URL } from '@/lib/site';

const REASONS = [
  'Quiero alquilar',
  'Quiero comprar',
  'Quiero poner en alquiler o vender mi propiedad',
  'Tasación',
  'Administración de mi propiedad',
];

export function ContactForm({ propertyId, compact = false, defaultMessage = '' }: { propertyId?: number; compact?: boolean; defaultMessage?: string }) {
  const [state, setState] = useState<{ status: 'idle' | 'sending' | 'ok' | 'error'; error?: string }>({ status: 'idle' });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setState({ status: 'sending' });
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, propertyId }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'No pudimos enviar tu consulta');
      form.reset();
      setState({ status: 'ok' });
    } catch (err) {
      setState({ status: 'error', error: err instanceof Error ? err.message : 'No pudimos enviar tu consulta' });
    }
  }

  return (
    <form className="stack" onSubmit={onSubmit}>
      <div className="hp" aria-hidden="true">
        <label>No completar<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="row">
        <div className="fld"><label htmlFor={`n${propertyId ?? ''}`}>Nombre y apellido</label><input id={`n${propertyId ?? ''}`} name="name" required maxLength={120} placeholder="Tu nombre" /></div>
        <div className="fld"><label htmlFor={`t${propertyId ?? ''}`}>Teléfono</label><input id={`t${propertyId ?? ''}`} name="phone" type="tel" maxLength={60} placeholder="351 000 0000" /></div>
      </div>
      <div className="fld"><label htmlFor={`e${propertyId ?? ''}`}>Correo electrónico</label><input id={`e${propertyId ?? ''}`} name="email" type="email" maxLength={160} placeholder="tu@correo.com" /></div>
      {!compact && (
        <div className="fld">
          <label htmlFor="reason">Motivo de la consulta</label>
          <select id="reason" name="reason" defaultValue={REASONS[0]}>
            {REASONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
      )}
      <div className="fld">
        <label htmlFor={`m${propertyId ?? ''}`}>Mensaje</label>
        <textarea id={`m${propertyId ?? ''}`} name="message" maxLength={4000} defaultValue={defaultMessage} placeholder="Contanos qué estás buscando" style={compact ? { minHeight: 90 } : undefined} />
      </div>
      {state.status === 'ok' && <div className="notice ok" role="status">¡Gracias! Recibimos tu consulta y te respondemos a la brevedad.</div>}
      {state.status === 'error' && <div className="notice err" role="alert">{state.error}</div>}
      <button className="btn btn-m btn-block" type="submit" disabled={state.status === 'sending'} style={{ minHeight: 52 }}>
        {state.status === 'sending' ? 'Enviando…' : 'Enviar consulta'}
      </button>
    </form>
  );
}
