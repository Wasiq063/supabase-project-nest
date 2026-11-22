import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useServerFn } from '@tanstack/react-start';
import { createCustomerOrder, getCustomerAccount } from '@/features/grito/store.functions';
import { cartTotals, deliverySchema, products, type CartItem, type PaymentMethod, type ProductId } from '@/features/grito/store';

export const Route = createFileRoute('/_authenticated/checkout')({
  head: () => ({ meta: [
    { title: 'Checkout | Grito for Gym' },
    { name: 'description', content: 'Review your Grito for Gym cart and enter delivery details.' },
    { property: 'og:title', content: 'Grito for Gym checkout' },
    { property: 'og:description', content: 'Review your order and choose payment on delivery.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
  ] }),
  component: CheckoutPage,
});

function readCart(): CartItem[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem('grito-cart-v1') ?? '[]');
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is CartItem => item !== null && typeof item === 'object' && 'productId' in item && products.some((product) => product.id === item.productId) && 'quantity' in item && Number.isInteger(item.quantity) && Number(item.quantity) > 0 && Number(item.quantity) <= 30);
  } catch {
    return [];
  }
}

function CheckoutPage() {
  const navigate = useNavigate();
  const createOrder = useServerFn(createCustomerOrder);
  const getAccount = useServerFn(getCustomerAccount);
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('cash_on_delivery');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const total = useMemo(() => cartTotals(items), [items]);

  useEffect(() => {
    setItems(readCart());
    setCartReady(true);
    let active = true;
    void getAccount().then((account) => {
      if (!active) return;
      setName(account.profile?.full_name ?? '');
      setPhone(account.profile?.phone ?? '');
    }).catch(() => undefined);
    return () => { active = false; };
  }, [getAccount]);

  function changeQuantity(productId: ProductId, delta: number) {
    const next = items.map((item) => item.productId === productId ? { ...item, quantity: Math.min(30, item.quantity + delta) } : item).filter((item) => item.quantity > 0);
    setItems(next);
    window.localStorage.setItem('grito-cart-v1', JSON.stringify(next));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    const parsed = deliverySchema.safeParse({ deliveryName: name, deliveryPhone: phone, deliveryLocation: location, paymentMethod: payment });
    if (!parsed.success) { setError('Enter a name, valid phone number, and complete delivery location.'); return; }
    if (items.length === 0) { setError('Add at least one item before placing your order.'); return; }
    setBusy(true);
    try {
      await createOrder({ data: { ...parsed.data, items } });
      window.localStorage.removeItem('grito-cart-v1');
      setOrderPlaced(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'We could not place your order. Please try again.'); }
    finally { setBusy(false); }
  }

  if (orderPlaced) return <main className="checkout-page"><header className="account-page-header"><Link to="/" className="store-wordmark">grito<span>for gym<span className="brand-dot">.</span></span></Link></header><div className="checkout-confirmation"><span><Check size={24}/></span><p className="eyebrow">ORDER RECEIVED</p><h1>Thanks for your order.</h1><p>Your order is saved to your account. Payment is due on delivery using the method you selected.</p><div><Button onClick={() => void navigate({ to: '/account' })}>View my orders <ArrowRight size={17}/></Button><Button variant="outline" onClick={() => void navigate({ to: '/' })}>Continue shopping</Button></div></div></main>;

  return <main className="checkout-page">
    <header className="account-page-header"><Link to="/" className="store-wordmark">grito<span>for gym<span className="brand-dot">.</span></span></Link><Button asChild variant="ghost"><Link to="/account">My account</Link></Button></header>
    <div className="checkout-content"><div className="checkout-heading"><p className="eyebrow">YOUR ORDER</p><h1>Checkout</h1><p>One last step: tell us where to bring your order.</p></div>
      <div className="checkout-columns">
        <section className="checkout-order"><div className="account-section-title"><ShoppingBag/><div><h2>Your cart</h2><p>{items.reduce((count, item) => count + item.quantity, 0)} item(s)</p></div></div>
          {!cartReady ? <p className="account-loading"><LoaderCircle className="animate-spin"/> Loading cart…</p> : items.length === 0 ? <div className="account-empty"><p>Your cart is empty.</p><Button asChild><Link to="/">Browse the range <ArrowRight size={16}/></Link></Button></div> : <div className="checkout-items">{items.map((item) => { const product = products.find((entry) => entry.id === item.productId); if (!product) return null; const low = 'price' in product ? product.price : product.priceMin; const high = 'price' in product ? product.price : product.priceMax; return <article className="checkout-item" key={item.productId}><img src={product.image} alt="" width={1024} height={1024}/><div className="checkout-item-info"><h3>{product.name}</h3><p>{low === high ? `PKR ${low}` : `PKR ${low}–${high}`} each</p><div className="quantity-controls"><Button type="button" size="icon" variant="outline" aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(item.productId, -1)}><Minus size={15}/></Button><span>{item.quantity}</span><Button type="button" size="icon" variant="outline" aria-label={`Add one ${product.name}`} disabled={item.quantity >= 30} onClick={() => changeQuantity(item.productId, 1)}><Plus size={15}/></Button></div></div><strong>{low === high ? `PKR ${low * item.quantity}` : `PKR ${low * item.quantity}–${high * item.quantity}`}</strong></article>; })}</div>}
          {items.length > 0 && <div className="checkout-total"><span>Order total</span><strong>{total.min === total.max ? `PKR ${total.min}` : `PKR ${total.min}–${total.max}`}</strong></div>}
        </section>
        <form className="checkout-form" onSubmit={submit}>
          <p className="eyebrow">DELIVERY DETAILS</p><h2>Where should we bring it?</h2>
          <Label htmlFor="delivery-name">Recipient name</Label><Input id="delivery-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={160}/>
          <Label htmlFor="delivery-phone">Phone number</Label><Input id="delivery-phone" type="tel" autoComplete="tel" placeholder="+92…" value={phone} onChange={(event) => setPhone(event.target.value)} required/>
          <Label htmlFor="delivery-location">Delivery location</Label><textarea id="delivery-location" className="store-textarea" autoComplete="street-address" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="House, street, area, and any useful directions" required minLength={5} maxLength={500}/>
          <fieldset className="payment-options"><legend>Payment on delivery</legend><label><input type="radio" name="payment-method" checked={payment === 'cash_on_delivery'} onChange={() => setPayment('cash_on_delivery')}/><span><strong>Cash</strong><small>Pay cash when your order arrives.</small></span></label><label><input type="radio" name="payment-method" checked={payment === 'bank_transfer_on_delivery'} onChange={() => setPayment('bank_transfer_on_delivery')}/><span><strong>Online bank transfer</strong><small>Transfer when your order arrives.</small></span></label></fieldset>
          {error && <p className="store-form-error" role="alert">{error}</p>}
          <Button type="submit" className="checkout-submit" disabled={busy || !cartReady || items.length === 0}>{busy ? <LoaderCircle className="animate-spin"/> : null}Place order · {total.min === total.max ? `PKR ${total.min}` : `PKR ${total.min}–${total.max}`} <ArrowRight size={17}/></Button>
          <p className="checkout-payment-note">No payment is collected online. You pay on delivery by your selected method.</p>
        </form>
      </div>
      <Link to="/" className="account-back"><ArrowLeft size={15}/> Back to shop</Link>
    </div>
  </main>;
}