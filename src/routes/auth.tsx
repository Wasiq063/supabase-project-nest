import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useCustomerAuth } from '@/features/grito/auth-context';

export const Route = createFileRoute('/auth')({
  validateSearch: (search: Record<string, unknown>) => ({
    next: search['next'] === 'checkout' || search['next'] === 'subscribe' ? search['next'] : 'account' as 'checkout' | 'subscribe' | 'account',
  }),
  head: () => ({ meta: [
    { title: 'Sign in or create an account | Grito for Gym' },
    { name: 'description', content: 'Create a Grito for Gym account with your name and phone number, or sign in to manage your orders.' },
    { property: 'og:title', content: 'Your Grito for Gym account' },
    { property: 'og:description', content: 'Sign in or create an account to manage orders and monthly plans.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const user = useCustomerAuth();
  const navigate = useNavigate();
  const { next } = Route.useSearch();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const continueToDestination = useCallback(() => {
    if (next === 'checkout') void navigate({ to: '/checkout' });
    else if (next === 'subscribe') void navigate({ to: '/subscribe' });
    else void navigate({ to: '/account' });
  }, [navigate, next]);

  useEffect(() => { if (user) continueToDestination(); }, [continueToDestination, user]);

  if (user) return null;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!email.trim() || password.length < 8) {
      setError('Enter a valid email and a password with at least 8 characters.');
      return;
    }
    if (mode === 'signup' && (!name.trim() || !/^\+?[0-9]{7,15}$/.test(phone.trim()))) {
      setError('Add your name and a valid phone number to create an account.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`, data: { full_name: name.trim(), phone: phone.trim() } },
        });
        if (signupError) throw signupError;
        if (data.session) continueToDestination();
        else setMessage('Check your email to confirm your account. You can sign in after confirming.');
      } else {
        const { error: signinError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (signinError) throw signinError;
        continueToDestination();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'We could not complete that request. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="account-entry">
    <Link to="/" className="store-wordmark">grito<span>for gym<span className="brand-dot">.</span></span></Link>
    <div className="account-entry-layout">
      <div className="account-entry-aside"><p className="eyebrow">YOUR ROUTINE, YOUR WAY</p><h1>Good to<br/>have you here.</h1><p>Sign in to finish your order, or create an account once to keep your details ready next time.</p></div>
      <form className="account-form" onSubmit={submit}>
        <p className="eyebrow">{mode === 'signin' ? 'WELCOME BACK' : 'GET STARTED'}</p>
        <h2>{mode === 'signin' ? 'Sign in' : 'Create your account'}</h2>
        {mode === 'signup' && <><Label htmlFor="account-name">Full name</Label><Input id="account-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required/><Label htmlFor="account-phone">Phone number</Label><Input id="account-phone" type="tel" autoComplete="tel" placeholder="+92…" value={phone} onChange={(event) => setPhone(event.target.value)} required/></>}
        <Label htmlFor="account-email">Email address</Label><Input id="account-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required/>
        <Label htmlFor="account-password">Password</Label><Input id="account-password" type="password" autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required/>
        {error && <p role="alert" className="store-form-error">{error}</p>}{message && <p role="status" className="store-form-success">{message}</p>}
        <Button className="account-submit" disabled={busy} type="submit">{busy ? <LoaderCircle className="animate-spin"/> : null}{mode === 'signin' ? 'Sign in' : 'Create account'} <ArrowRight size={17}/></Button>
        <p className="account-toggle">{mode === 'signin' ? 'New to Grito?' : 'Already have an account?'} <Button type="button" variant="link" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setMessage(''); }}>{mode === 'signin' ? 'Create an account' : 'Sign in'}</Button></p>
        <p className="account-security-note">Your account keeps your name and phone ready for future orders.</p>
      </form>
    </div>
    <Link to="/" className="account-back"><ArrowLeft size={15}/> Back to shop</Link>
  </main>;
}