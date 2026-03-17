'use client';

import { signIn } from 'next-auth/react';

export function LoginButton() {
  return (
    <button
      className="rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold transition hover:bg-indigo-400"
      onClick={() => signIn('discord', { callbackUrl: '/register/email' })}
    >
      Login with Discord
    </button>
  );
}
