import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, LoaderCircle, LogOut, PackageCheck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useCustomerAuth } from '@/features/grito/auth-context';
import { getCustomerAccount, saveCustomerProfile } from '@/features/grito/store.functions';
import { useServerFn } from '@tanstack/react-start';
import { products } from '@/features/grito/store';

export const Route = createFileRoute('/_authenticated/account')({
  head: () => ({ meta: [
    { title: 'My account and orders | Grito for Gym' },
    { name: 'description', content: 'View Grito for Gym order history, monthly plans, and saved delivery details.' },
    { property: 'og:title', content: 'My Grito for Gym account' },
    { property: 'og:description', content: 'Your orders, plans, and saved contact details.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: AccountPage,
});

function AccountPage() {
  const user = useCustomerAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const getAccount = useServerFn(getCustomerAccount);
  const updateProfile = useServerFn(saveCustomerProfile);
  const [account, setAccount] = useState<Awaited<ReturnType<typeof getAccount>> | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void getAccount().then((data) => {
      if (!active) return;
      setAccount(data);
      setFullName(data.profile?.full_name ?? '');
      setPhone(data.profile?.phone ?? '');
    }).catch(() => { if (active) setError('Your account details could not be loaded. Please refresh and try again.'); });
    return () => { active = false; };
  }, [getAccount]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try { await updateProfile({ data: { fullName, phone } }); setNotice('Your details are saved.'); }
    catch { setError('Could not save your details. Check your name and phone number.'); }
    finally { setBusy(false); }
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: '/auth', replace: true, search: { next: 'account' } });
  }

  return <main className="account-page">
    <header className="account-page-header"><Link to="/" className="store-wordmark">grito<span>for gym<span className="brand-dot">.</span></span></Link><Button variant="ghost" onClick={signOut}><LogOut size={16}/> Sign out</Button></header>
    <div className="account-page-content">
      <div className="account-page-title"><p className="eyebrow">YOUR GRITO ACCOUNT</p><h1>Good to see you{user?.user_metadata?.['full_name'] ? `, ${String(user.user_metadata['full_name']).split(' ')[0]}` : ''}.</h1><p>Manage your saved details and see what you’ve ordered.</p></div>
      <section className="account-profile-section"><div className="account-section-title"><UserRound/><div><h2>Your details</h2><p>Saved for a quicker checkout next time.</p></div></div><form className="account-profile-form" onSubmit={save}><div><Label htmlFor="profile-name">Full name</Label><Input id="profile-name" autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} required maxLength={160}/></div><div><Label htmlFor="profile-phone">Phone number</Label><Input id="profile-phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} required/></div><Button type="submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin"/> : null}Save details</Button></form>{error && <p role="alert" className="store-form-error">{error}</p>}{notice && <p role="status" className="store-form-success">{notice}</p>}</section>
      <section className="account-history-section"><div className="account-section-title"><PackageCheck/><div><h2>Order history</h2><p>Your past orders and monthly plan requests.</p></div></div>
        {account ? <>
          {account.orders.length === 0 ? <div className="account-empty"><p>No orders yet.</p><Button asChild><Link to="/">Browse the range <ArrowRight size={16}/></Link></Button></div> : <div className="account-history-list">{account.orders.map((order) => <article className="account-history-entry" key={order.id}><div><strong>Order · {new Date(order.created_at).toLocaleDateString()}</strong><span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} item(s) · {order.status.replaceAll('_', ' ')}</span></div><ul>{order.items.map((item) => { const product = products.find((entry) => entry.id === item.product_id); return <li key={item.id}>{item.quantity} × {product?.name ?? 'Grito product'}</li>; })}</ul><small>{order.payment_method === 'cash_on_delivery' ? 'Cash on delivery' : 'Bank transfer on delivery'}</small></article>)}</div>}
          <div className="account-plan-history"><h3>Monthly plans</h3>{account.subscriptions.length === 0 ? <p>No monthly plans yet.</p> : account.subscriptions.map((plan) => <article className="account-history-entry" key={plan.id}><div><strong>{plan.plan_type.replaceAll('_', ' ')}</strong><span>{plan.bottles_per_month} bottles · PKR {plan.unit_price} each</span></div><small>{plan.status.replaceAll('_', ' ')} · {plan.product_id === 'pea_creatine_shake' ? 'Pea protein + creatine' : 'Pea protein'}</small></article>)}<Button asChild variant="outline"><Link to="/subscribe">Explore plans <ArrowRight size={16}/></Link></Button></div>
        </> : <p className="account-loading"><LoaderCircle className="animate-spin"/> Loading your orders…</p>}
      </section>
      <Link to="/" className="account-back"><ArrowLeft size={15}/> Back to shop</Link>
    </div>
  </main>;
}