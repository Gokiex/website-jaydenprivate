'use client';

import { useState } from 'react';

export default function EmailRegisterPage() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');

  async function sendCode() {
    const res = await fetch('/api/email/send-code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    setMessage(data.message ?? data.error);
  }

  async function verifyCode() {
    const res = await fetch('/api/email/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code })
    });
    const data = await res.json();
    setMessage(data.message ?? data.error);
    if (res.ok) window.location.href = '/dashboard';
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="card w-full max-w-md space-y-4 p-8">
        <h1 className="text-2xl font-semibold">Verify email</h1>
        <input className="w-full rounded-xl border border-white/10 bg-black/20 p-3" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="w-full rounded-xl bg-indigo-500 p-3 font-semibold" onClick={sendCode}>Send verification code</button>
        <input className="w-full rounded-xl border border-white/10 bg-black/20 p-3 tracking-[0.3em]" placeholder="123456" value={code} maxLength={6} onChange={(e) => setCode(e.target.value)} />
        <button className="w-full rounded-xl bg-emerald-500 p-3 font-semibold" onClick={verifyCode}>Verify code</button>
        {message && <p className="text-sm text-slate-300">{message}</p>}
      </div>
    </main>
  );
}
