import { LoginButton } from '@/components/login-button';

const faqs = [
  { q: 'Who can use JaydenPrivate?', a: 'Only Discord members in our private guild can apply.' },
  { q: 'How fast is approval?', a: 'Applications are manually reviewed by admins and usually processed quickly.' },
  { q: 'Can I access AMP directly?', a: 'No. All server controls are proxied securely through this portal.' }
];

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-20 px-6 py-16">
      <section className="card p-10 shadow-premium">
        <p className="mb-3 text-indigo-300">Private AMP Hosting</p>
        <h1 className="text-4xl font-bold md:text-6xl">JaydenPrivate game hosting for trusted friends.</h1>
        <p className="mt-4 max-w-3xl text-slate-300">Premium performance, fully private orchestration, and controlled provisioning through Discord + email verification.</p>
        <div className="mt-8"><LoginButton /></div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {['Discord login', 'Email verification', 'Admin approval + AMP provisioning'].map((step, i) => (
          <article className="card p-6" key={step}>
            <p className="text-xs text-indigo-300">STEP {i + 1}</p>
            <h2 className="mt-2 text-lg font-semibold">{step}</h2>
          </article>
        ))}
      </section>

      <section className="card p-8">
        <h2 className="text-2xl font-semibold">Application process</h2>
        <p className="mt-3 text-slate-300">Submit your server request with requested RAM, version, and notes. An admin reviews, can adjust RAM, and then approves provisioning to AMP.</p>
      </section>

      <section className="card p-8">
        <h2 className="text-2xl font-semibold">FAQ</h2>
        <div className="mt-4 space-y-4">
          {faqs.map((faq) => (
            <article key={faq.q}>
              <h3 className="font-medium">{faq.q}</h3>
              <p className="text-slate-300">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
