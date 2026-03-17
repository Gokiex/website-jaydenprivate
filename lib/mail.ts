import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendVerificationCode(email: string, code: string) {
  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
    throw new Error('Missing mail configuration');
  }

  await resend.emails.send({
    from: process.env.RESEND_FROM,
    to: email,
    subject: 'JaydenPrivate verification code',
    html: `<div style="font-family:Arial,sans-serif;background:#05070d;color:#fff;padding:16px;border-radius:12px"><h2>Your verification code</h2><p>Use this code in the next 10 minutes:</p><p style="font-size:32px;letter-spacing:8px"><strong>${code}</strong></p></div>`
  });
}
