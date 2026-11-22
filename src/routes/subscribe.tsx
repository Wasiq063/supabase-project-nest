import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useServerFn } from '@tanstack/react-start';
import { useCustomerAuth } from '@/features/grito/auth-context';
import { getCustomerAccount, requestCustomerSubscription } from '@/features/grito/store.functions';
import { monthlyPlanPrice, products, subscriptionPlans, type PaymentMethod } from '@/features/grito/store';

export const Route = createFileRoute('/subscribe')({
  head: () => ({ meta: [
    { title: 'Monthly shake plans | Grito for Gym' },
    { name: 'description', content: 'Choose a monthly Grito for Gym plan. Subscription shakes are PKR 450 per bottle, with 3-per-week, 5-per-week, and custom options.' },
    { property: 'og:title', content: 'Grito for Gym monthly plans' },
    { property: 'og:description', content: 'Choose a monthly plan at PKR 450 per shake bottle.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: SubscribePage,
});

function SubscribePage() {
  const user = useCustomerAuth();
  const submitSubscription = useServerFn(requestCustomerSubscription);
  const getAccount = useServerFn(getCustomerAccount);
  const [planType, setPlanType] = useState<'three_per_week' | 'five_per_week' | 'custom'>('three_per_week');
  const [bottles, setBottles] = useState('12');
  const [productId, setProductId] = useState<'pea_shake' | 'pea_creatine_shake'>('pea_shake');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cash_on_delivery');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [customQuantity, setCustomQuantity] = useState(12);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void getAccount().then((account) => {
      if (active) { setName(account.profile?.full_name ?? ''); setPhone(account.profile?.phone ?? ''); }
    }).catch(() => undefined);
    return () => { active = false; };
  }, [getAccount, user]);

  function selectPlan(value: 'three_per_week' | 'five_per_week' | 'custom') {
    setPlanType(value);
    if (value === 'three_per_week') setBottles('12');
    else if (value === 'five_per_week') setBottles('20');
    else setBottles(String(customQuantity));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) { setError('Sign in to save your monthly plan request.'); return; }
    const quantity = Number(bottles);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 180) { setError('Choose a monthly quantity from 1 to 180 bottles.'); return; }
    setError(''); setBusy(true);
    try {
      await submitSubscription({ data: { planType, bottlesPerMonth: quantity, productId, deliveryName: name, deliveryPhone: phone, deliveryLocation: location, paymentMethod: payment } });
      setSaved(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'We could not save this plan. Please try again.'); }
    finally { setBusy(false); }
  }

  const selectedProduct = products.find((product) => product.id === productId);

  if (saved) return <main className="subscribe-page"><header className="account-page-header"><Link to="/" className="store-wordmark">grito<span>for gym<span className="brand-dot">.</span></span></Link><Button asChild variant="ghost"><Link to="/account">My account</Link></Button></header><div className="checkout-confirmation"><span><Check size={24}/></span><p className="eyebrow">PLAN REQUEST SAVED</p><h1>Your monthly plan is on its way.</h1><p>Your request has been saved to your account at PKR 450 per bottle. Payment is due on delivery using your selected method.</p><Button asChild><Link to="/account">View my account <ArrowRight size={17}/></Link></Button></div></main>;

  return <main className="subscribe-page">
    <header className="account-page-header"><Link to="/" className="store-wordmark">grito<span>for gym<span className="brand-dot">.</span></span></Link><div className="store-nav">{user ? <Button asChild variant="ghost"><Link to="/account">My account</Link></Button> : <Button asChild variant="outline"><Link to="/auth" search={{ next: 'subscribe' }}>Sign in</Link></Button>}</div></header>
    <div className="subscribe-content"><div className="checkout-heading"><p className="eyebrow">A MONTHLY ROUTINE</p><h1>Make a plan that fits.</h1><p>Choose your shake and monthly quantity. Each bottle is PKR 450 on a plan.</p></div>
      <form className="subscribe-form" onSubmit={submit}>
        <section className="plan-choice-section"><p className="eyebrow">1 · CHOOSE A FREQUENCY</p><div className="plan-choice-grid">{subscriptionPlans.map((plan) => <label className={`plan-choice ${planType === plan.id ? 'selected' : ''}`} key={plan.id}><input type="radio" name="plan" checked={planType === plan.id} onChange={() => selectPlan(plan.id)}/><span><strong>{plan.name}</strong><small>{plan.detail}</small></span>{planType === plan.id && <Check size={17}/>}</label>)}</div>
          {planType === 'custom' && <div className="custom-plan-control"><Label htmlFor="monthly-quantity">Bottles per month</Label><div className="custom-stepper"><Button type="button" size="icon" variant="outline" aria-label="Reduce monthly bottles" disabled={customQuantity <= 1} onClick={() => { const value = Math.max(1, customQuantity - 1); setCustomQuantity(value); setBottles(String(value)); }}><ArrowLeft size={15}/></Button><Input id="monthly-quantity" type="number" min={1} max={180} step={1} value={bottles} onChange={(event) => { setBottles(event.target.value); const value = Number(event.target.value); if (Number.isInteger(value) && value >= 1 && value <= 180) setCustomQuantity(value); }}/><Button type="button" size="icon" variant="outline" aria-label="Add monthly bottles" disabled={customQuantity >= 180} onClick={() => { const value = Math.min(180, customQuantity + 1); setCustomQuantity(value); setBottles(String(value)); }}><ArrowRight size={15}/></Button></div></div>}
        </section>
        <section className="plan-choice-section"><p className="eyebrow">2 · CHOOSE YOUR SHAKE</p><div className="subscribe-product-options"><label className={productId === 'pea_shake' ? 'selected' : ''}><input type="radio" name="subscription-product" checked={productId === 'pea_shake'} onChange={() => setProductId('pea_shake')}/><span>Pea Protein Shake</span></label><label className={productId === 'pea_creatine_shake' ? 'selected' : ''}><input type="radio" name="subscription-product" checked={productId === 'pea_creatine_shake'} onChange={() => setProductId('pea_creatine_shake')}/><span>Pea Protein + Creatine</span></label></div><p className="subscription-price-summary">{bottles || '0'} bottles × PKR 450 <strong>PKR {monthlyPlanPrice(Number(bottles) || 0)} / month</strong></p></section>
        <section className="plan-choice-section"><p className="eyebrow">3 · DELIVERY DETAILS</p><div className="checkout-form-fields"><div><Label htmlFor="subscription-name">Recipient name</Label><Input id="subscription-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required/></div><div><Label htmlFor="subscription-phone">Phone number</Label><Input id="subscription-phone" type="tel" autoComplete="tel" placeholder="+92…" value={phone} onChange={(event) => setPhone(event.target.value)} required/></div><div className="full-width"><Label htmlFor="subscription-location">Delivery location</Label><textarea id="subscription-location" className="store-textarea" autoComplete="street-address" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="House, street, area, and useful directions" required minLength={5} maxLength={500}/></div></div>
          <fieldset className="payment-options"><legend>Payment on delivery</legend><label><input type="radio" name="subscription-payment" checked={payment === 'cash_on_delivery'} onChange={() => setPayment('cash_on_delivery')}/><span><strong>Cash</strong><small>Pay cash when your order arrives.</small></span></label><label><input type="radio" name="subscription-payment" checked={payment === 'bank_transfer_on_delivery'} onChange={() => setPayment('bank_transfer_on_delivery')}/><span><strong>Online bank transfer</strong><small>Transfer when your order arrives.</small></span></label></fieldset>
        </section>
        {!user && <p className="store-signin-note">Sign in or create an account to save this monthly plan. Your choices stay on this page.</p>}{error && <p role="alert" className="store-form-error">{error}</p>}
        {user ? <Button type="submit" className="checkout-submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin"/> : null}Request monthly plan · PKR {monthlyPlanPrice(Number(bottles) || 0)} / month <ArrowRight size={17}/></Button> : <Button asChild className="checkout-submit"><Link to="/auth" search={{ next: 'subscribe' }}>Sign in to continue <ArrowRight size={17}/></Link></Button>}
        <p className="checkout-payment-note">Monthly plans are saved as requests. Payment is collected on delivery; recurring automatic charges are not used.</p>
      </form>
      <Link to="/" className="account-back"><ArrowLeft size={15}/> Back to shop</Link>
    </div>
  </main>;
}