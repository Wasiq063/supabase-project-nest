import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ShoppingBag, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCustomerAuth } from '@/features/grito/auth-context';
import { cartTotals, products, type CartItem, type ProductId } from '@/features/grito/store';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Grito for Gym | Pea Protein Shakes in Karachi' },
      { name: 'description', content: 'Shop Grito for Gym pea-protein shakes, creatine shakes, and reusable shaker bottles. Order with payment on delivery or choose a monthly plan.' },
      { property: 'og:title', content: 'Grito for Gym | Pea Protein Shakes' },
      { property: 'og:description', content: 'Pea-protein shakes for your routine. Shop single servings or explore a monthly plan.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Storefront,
});

function Storefront() {
  const user = useCustomerAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [added, setAdded] = useState<ProductId | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('grito-cart-v1');
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) setItems(parsed as CartItem[]);
      }
    } catch {
      window.localStorage.removeItem('grito-cart-v1');
    }
  }, []);

  function addToCart(productId: ProductId) {
    const next = [...items];
    const existing = next.find((item) => item.productId === productId);
    if (existing) existing.quantity += 1;
    else next.push({ productId, quantity: 1 });
    setItems(next);
    window.localStorage.setItem('grito-cart-v1', JSON.stringify(next));
    setAdded(productId);
    window.setTimeout(() => setAdded(null), 1600);
  }

  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = cartTotals(items);

  return (
    <div className="store-page">
      <header className="store-header">
        <Link to="/" className="store-wordmark" aria-label="Grito for Gym home">grito<span>for gym<span className="brand-dot">.</span></span></Link>
        <nav aria-label="Main navigation" className="store-nav">
          <a href="#shop">Shop</a>
          <Link to="/subscribe">Monthly plan</Link>
          {user ? <Link to="/account" aria-label="My account"><UserRound size={18}/><span>My account</span></Link> : <Link to="/auth" search={{ next: 'account' }}>Sign in</Link>}
          <Button asChild variant="outline" className="store-cart-button">
            <Link to="/checkout" aria-label={`View cart, ${quantity} items`}><ShoppingBag size={17}/><span>Cart {quantity > 0 ? `(${quantity})` : ''}</span></Link>
          </Button>
        </nav>
      </header>

      <main>
        <section className="store-intro">
          <div className="store-intro-copy">
            <p className="eyebrow">GRITO FOR GYM · KARACHI</p>
            <h1>Protein,<br/>minus the prep<span className="brand-dot">.</span></h1>
            <p>Pea-protein shakes and the essentials for your routine. Choose a single serving or set up a monthly plan.</p>
            <Button asChild className="store-primary-cta"><a href="#shop">Shop the range <ArrowRight size={17}/></a></Button>
          </div>
          <div className="store-intro-image"><img src={products[0].image} alt="Chocolate pea-protein shake and reusable shaker bottle" width={1024} height={1024}/></div>
          <div className="store-intro-footer"><span>PLANT-BASED PROTEIN</span><span>PAY ON DELIVERY</span></div>
        </section>

        <section className="store-range" id="shop">
          <div className="store-section-heading">
            <div><p className="eyebrow">THE GRITO RANGE</p><h2>Find your everyday pick.</h2></div>
            <p>Simple choices. Your delivery details are collected when you check out.</p>
          </div>
          <div className="store-product-grid">
            {products.map((product, index) => (
              <article className="store-product" key={product.id}>
                <div className="store-product-photo"><img src={product.image} alt={product.name} width={1024} height={1024} loading="lazy"/><span className="store-product-index">0{index + 1}</span></div>
                <div className="store-product-details">
                  <p className="eyebrow">{product.flavor === 'Equipment' ? 'REUSABLE EQUIPMENT' : 'SINGLE-SERVING SHAKE'}</p>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="store-product-price">
                    <strong>{'price' in product ? `PKR ${product.price}` : `PKR ${product.priceMin}–${product.priceMax}`}</strong>
                    <span>{'price' in product ? 'per bottle' : 'price range per bottle'}</span>
                  </div>
                  <Button className="store-add-button" variant={index === 0 ? 'default' : 'outline'} onClick={() => addToCart(product.id)}>
                    {added === product.id ? <><Check size={16}/> Added to cart</> : <>Add to cart <ArrowUpRight size={16}/></>}
                  </Button>
                </div>
              </article>
            ))}
          </div>
          <p className="store-price-note">The shaker bottle price is shown as a range while the final price is being confirmed.</p>
        </section>

        <section className="store-plan-band">
          <div><p className="eyebrow">A MONTHLY ROUTINE</p><h2>Make a plan that fits.</h2><p>Choose 3 or 5 bottles a week, or set a custom monthly quantity. Subscription bottles are PKR 450 each.</p></div>
          <Button asChild variant="outline" className="store-plan-link"><Link to="/subscribe">Explore monthly plans <ArrowRight size={17}/></Link></Button>
        </section>

        <section className="store-bottom-note"><span>PAYMENT ON DELIVERY</span><p>Choose cash or online bank transfer when your order arrives.</p><span>YOUR DETAILS, SAVED ONCE</span><p>Create an account to keep your name and phone ready for future orders.</p></section>
      </main>
      <footer className="store-footer"><Link to="/" className="store-wordmark">grito<span>for gym<span className="brand-dot">.</span></span></Link><span>HABIB UNIVERSITY · KARACHI</span></footer>
      {quantity > 0 && <div className="store-cart-summary"><span>{quantity} item{quantity === 1 ? '' : 's'} · {total.min === total.max ? `PKR ${total.min}` : `PKR ${total.min}–${total.max}`}</span><Button asChild><Link to="/checkout">View cart <ArrowRight size={16}/></Link></Button></div>}
    </div>
  );
}