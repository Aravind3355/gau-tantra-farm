import { FormEvent, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient, Session } from '@supabase/supabase-js';
import './style.css';
import Pages from './pages';

const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
const db = url && key ? createClient(url, key) : null;
type Product = { id: string; name: string; slug: string; description: string | null; weight: string | null; price: number | null; sale_price: number | null; stock_quantity: number; image_url: string | null };
type Order = { id: string; order_number: number; total_amount: number; order_status: string; payment_status: string };
const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
const load = (): Record<string, number> => { try { return JSON.parse(localStorage.cart || '{}'); } catch { return {}; } };

function CustomCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const move = (event: MouseEvent) => {
      setPosition({ x: event.clientX, y: event.clientY });
      setVisible(true);
      const target = event.target as HTMLElement | null;
      setInteractive(Boolean(target?.closest('a, button, select, input, textarea, [role="button"]')));
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);
    const enter = () => setVisible(true);
    window.addEventListener('mousemove', move);
    window.addEventListener('mousedown', down);
    window.addEventListener('mouseup', up);
    document.addEventListener('mouseleave', leave);
    document.addEventListener('mouseenter', enter);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down);
      window.removeEventListener('mouseup', up);
      document.removeEventListener('mouseleave', leave);
      document.removeEventListener('mouseenter', enter);
    };
  }, []);

  return <div
    aria-hidden="true"
    className={`custom-cursor ${visible ? 'is-visible' : ''} ${pressed ? 'is-pressed' : ''} ${interactive ? 'is-interactive' : ''}`}
    style={{ left: position.x, top: position.y }}
  />;
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [shipping, setShipping] = useState<number | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState(load);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [request, setRequest] = useState(() => crypto.randomUUID());

  const [hash, setHash] = useState(location.hash);
  const [search, setSearch] = useState('');
  const [variantChoice, setVariantChoice] = useState<Record<string, string>>({ vermicompost: 'vermicompost-1kg', 'cow-dung': 'cow-dung-12pcs', 'gau-arka': 'gau-arka-200ml' });
  const [saved, setSaved] = useState<any>(null);
  const [page = '', arg] = hash.replace(/^#\/?/, '').split('/');
  useEffect(() => { const go = () => { setHash(location.hash); setMsg(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }; addEventListener('hashchange', go); return () => removeEventListener('hashchange', go); }, []);

  // Reveal content as it enters the viewport.
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('.intro-copy, .farm-feature, .product-intro, .catalog-card, footer, .account-panel');
    nodes.forEach(node => node.classList.add('reveal-on-scroll'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [page, products.length]);
  useEffect(() => {
    let active = true;
    if (!db) return;
    db.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    });
    const { data } = db.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (page === 'checkout' && session && db) {
      db.from('addresses').select('*').eq('user_id', session.user.id)
        .order('created_at', { ascending: false }).limit(1)
        .then(({ data, error }) => {
          if (error) setMsg('Could not load your saved address: ' + error.message);
          setSaved(data?.[0] ?? null);
        });
    } else setSaved(null);
  }, [page, session?.user.id]);

  const refresh = async () => {
    if (!db) return;
    const [p, s, o] = await Promise.all([
      db.from('products').select('*').eq('is_active', true).order('name'),
      db.from('settings').select('*').single(),
      session
        ? db.from('orders').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false })
        : Promise.resolve({ data: [], error: null } as any),
    ]);
    if (p.error) setMsg('Products could not load: ' + p.error.message);
    if (s.error) setMsg('Store settings could not load: ' + s.error.message);
    if (o.error) setMsg('Your orders could not load: ' + o.error.message);
    setProducts(p.data ?? []);
    setShipping(s.data?.cod_enabled ? Number(s.data.shipping_charge ?? 0) : null);
    setOrders(o.data ?? []);
  };

  useEffect(() => { refresh(); }, [session?.user.id]);
  useEffect(() => { localStorage.cart = JSON.stringify(cart); setRequest(crypto.randomUUID()); }, [cart]);

  const items = products.filter(p => cart[p.id] && p.price);
  const subtotal = items.reduce((t, p) => t + (p.sale_price ?? p.price!) * cart[p.id], 0);
  const whatsappNumber = '919820034398';
  const whatsappUrl = (message: string) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  const setQty = (p: Product, q: number) => setCart(c => {
    const next = { ...c, [p.id]: Math.min(q, p.stock_quantity) };
    if (next[p.id] < 1) delete next[p.id];
    return next;
  });

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!db) return setMsg('Supabase is not connected. Check your .env.local file.');
    setBusy(true);
    setMsg('');
    try {
      if (authMode === 'register') {
        const { data, error } = await db.auth.signUp({
          email: authEmail.trim().toLowerCase(),
          password: authPassword,
          options: { data: { full_name: authName.trim(), phone: authPhone.trim() } },
        });
        if (error) throw error;
        if (!data.session) {
          setMsg('Account created. Please verify your email using the link sent to your inbox, then log in.');
          setAuthMode('login');
        } else {
          setMsg('Your account has been created successfully.');
        }
      } else {
        const { error } = await db.auth.signInWithPassword({
          email: authEmail.trim().toLowerCase(), password: authPassword,
        });
        if (error) throw error;
        setMsg('You are logged in successfully.');
      }
    } catch (error) {
      setMsg(error instanceof Error ? error.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  async function order(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const address = Object.fromEntries(new FormData(e.currentTarget));
    if (!session || !db) return setMsg('Please log in before placing your order.');
    setBusy(true);
    const { data, error } = await db!.rpc('place_cod_order', {
      p_request: request, p_address: address, p_items: items.map(p => ({ id: p.id, qty: cart[p.id] })),
    });
    setBusy(false);
    if (error) { setBusy(false); return setMsg(error.message); }
    // Keep the submitted delivery address available for the next checkout.
    const addressRow = { user_id: session.user.id, name: String(address.name || ''), phone: String(address.phone || ''), line: String(address.line || ''), city: String(address.city || ''), state: String(address.state || ''), pin: String(address.pin || '') };
    const { error: addressError } = await db.from('addresses').insert(addressRow);
    if (addressError) setMsg('Order placed, but address could not be saved: ' + addressError.message);
    setBusy(false);
    setCart({});
    location.hash = `/order/${data}`;
    setMsg(`Order ${data} placed. Pay in cash on delivery.`);
    refresh();
  }

  return <>
    <CustomCursor />
    <header><a href="#/"><img src="/logo.webp" alt="Gau Tantra Farm" /></a>
      <nav><a href="#/">Home</a><a href="#/about">About</a><a href="#/products">Products</a><a href="#/farm">Our Farm</a><a href="#/contact">Contact</a><a href="#/contribution">Contribution</a><a href="#/wishlist">Wishlist</a><a href="#/cart">Cart ({items.reduce((t, p) => t + cart[p.id], 0)})</a><a href="#/account">Account</a></nav>
    </header>
    <main id="top" key={page}>
      {!page && <>
        <section className="hero">
          <p className="eyebrow">NATURAL • CIRCULAR • SUSTAINABLE</p>
          <h1>From our cows to your soil.</h1>
          <p className="hero-copy">Rooted near Khopoli, Gau Tantra Farm is building a thoughtful, cow-based farming ecosystem. Explore our vermicompost and cow dung products, made to help put natural resources back to work in the soil.</p>
          <div className="row"><a className="button" href="#/products">Explore our products</a><a className="text-link" href="#/about">Discover our story</a></div>
        </section>
        <section className="intro-copy">
          <p className="eyebrow">A FARM WITH A PURPOSE</p><h2>Making meaningful use of the land we care for.</h2>
          <p>Gau Tantra Farm began after COVID-19 with a simple idea: To make meaningful use of our land near Khopoli, Raigad district between Mumbai and Pune. What began as an interest gradually grew into a deeper commitment to caring for cows and developing a sustainable agricultural ecosystem.</p>
          <a href="#/about">Read the Gau Tantra story →</a>
        </section>
        <section className="farm-feature">
          <img src="/images/gau-tantra-herd.webp" alt="Cattle at Gau Tantra Farm" loading="lazy"/>
          <div><p className="eyebrow">OUR FARM • KHOPOLI, Raigad, MAHARASHTRA</p><h2>Care for cows. Respect for nature. Value for the soil.</h2>
          <p>We believe farm resources can be used thoughtfully. Our focus is on cow-based products and natural soil-care materials that connect everyday farming practices with a more circular way of working.</p>
          <a href="#/farm">Explore our farm →</a></div>
        </section>
        <section className="product-intro"><p className="eyebrow">FROM THE FARM</p><h2>Simple products, inspired by nature.</h2><p>Explore our two product ranges: vermicompost for soil enrichment and cow dung cakes for traditional farm and household uses.</p></section>
        <section className="home-contribution">
          <div className="home-contribution-mark" aria-hidden="true">♡</div>
          <div className="home-contribution-copy">
            <p className="eyebrow">VISIT • CONNECT • SUPPORT</p>
            <h2>Spend a day with our cows. Support only if you wish.</h2>
            <p>Come and enjoy a peaceful day at Gau Tantra Farm. Spend time with our cows, experience farm life, and enjoy tea and snacks. Your visit is free, and any contribution towards cow care is completely voluntary.</p>
            <a className="home-contribution-link" href="#/contribution">Discover the farm experience and ways to contribute <span aria-hidden="true">→</span></a>
          </div>
          <div className="home-contribution-note">
            <span>YOUR VISIT</span>
            <strong>Free</strong>
            <small>Tea and snacks included</small>
            <span className="home-contribution-divider"></span>
            <span>YOUR SUPPORT</span>
            <strong>Optional</strong>
            <small>Every contribution is your choice</small>
          </div>
        </section>
      </>}
      {msg && <p className="msg" role="status">{msg}<button onClick={() => setMsg('')}>Close</button></p>}
      {(!page || page === 'products') && <section className="catalog-section"><p className="eyebrow">SHOP GAU TANTRA</p><h2>{page === 'products' ? 'Choose what your soil needs' : 'Thoughtful products from our farm'}</h2><p className="section-copy">Choose a product, select the pack size you need and see its MRP before adding it to your cart.</p>
        {page === 'products' && <input type="search" aria-label="Search products" placeholder="Search products" value={search} onChange={e => setSearch(e.target.value)} />}
        <div className="catalog-grid">
          {([
            { key: 'vermicompost', title: 'Vermicompost', image: '/images/vermicompost.webp', text: 'Organic matter processed with the help of earthworms, offered in convenient pack sizes for home gardens and farms.', variants: products.filter(p => p.slug?.startsWith('vermicompost-')) },
            { key: 'cow-dung', title: 'Cow Dung Cakes', image: '/images/cow-dung-cakes.jpg', text: 'Traditional cow dung cakes, available in practical pack options.', variants: products.filter(p => p.slug?.startsWith('cow-dung-')) },
            { key: 'gau-arka', title: 'Gau Arka', image: '/images/gau-arka.jpeg', text: 'Gau Arka in bottle sizes shown in our product price list.', variants: products.filter(p => p.slug?.startsWith('gau-arka-')) }
          ]).filter(f => f.title.toLowerCase().includes(search.toLowerCase())).map(f => {
            const selected = f.variants.find(p => p.slug === (variantChoice[f.key] || f.variants[0]?.slug)) || f.variants[0];
            return <article
              className="catalog-card"
              key={f.key}
              onMouseMove={event => {
                if (window.matchMedia('(hover: none)').matches) return;
                const rect = event.currentTarget.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                event.currentTarget.style.setProperty('--tilt-x', `${(-y * 5).toFixed(2)}deg`);
                event.currentTarget.style.setProperty('--tilt-y', `${(x * 6).toFixed(2)}deg`);
              }}
              onMouseLeave={event => {
                event.currentTarget.style.setProperty('--tilt-x', '0deg');
                event.currentTarget.style.setProperty('--tilt-y', '0deg');
              }}
            >
              <img src={f.image} alt={f.title} loading="lazy"/>
              <div className="catalog-card-body"><p className="eyebrow">GAU TANTRA FARM</p><h3>{f.title}</h3><p>{f.text}</p>
                
{f.variants.length ? <>
  <label className="variant-label">Select Size / Pack
    <select
      value={selected?.slug || ''}
      onChange={e => setVariantChoice(v => ({
        ...v,
        [f.key]: e.target.value
      }))}
    >
      {[...f.variants]
        .sort((a, b) =>
          Number.parseInt(a.weight || '0', 10) -
          Number.parseInt(b.weight || '0', 10)
        )
        .map(p => (
          <option key={p.id} value={p.slug}>
            {p.weight || p.name.replace(f.title, '').trim()} — {inr(Number(p.price || 0))}/-
          </option>
        ))}
    </select>
  </label>

  <button
  className="add-cart-btn"
  disabled={!selected || !selected.price || selected.stock_quantity <= 0}
  onClick={() => {
    if (selected) { setQty(selected, (cart[selected.id] || 0) + 1); setMsg(`${selected.name} added to your cart.`); }
  }}
>
  {selected?.stock_quantity > 0
    ? 'Add selected pack to cart'
    : 'Currently unavailable'}
</button>
<a
  className="whatsapp-book-btn"
  href={whatsappUrl(
    `Hello Gau Tantra Farm, I would like to enquire/book:\\nProduct: ${f.title}\\nPack: ${selected?.weight || selected?.name || 'Please share options'}\\nPrice: ${selected?.price ? inr(Number(selected.price)) : 'Please confirm'}\\nPlease share availability and booking details.`
  )}
  target="_blank"
  rel="noopener noreferrer"
>
  <span aria-hidden="true">☏</span> Book via WhatsApp
</a>
</> : <p className="availability-note">
  Pack options are being prepared. Please contact us for availability.
</p>}

              </div>
            </article>;
          })}
        </div>
      </section>}

      {(page === 'cart' || page === 'checkout') && <section><h2>{page === 'cart' ? 'Your cart' : 'Checkout'}</h2>
        {!items.length && <p>Your cart is empty. Add a product to begin.</p>}
        {items.map(p => <div className="row" key={p.id}><span>{p.name}</span>
          <input type="number" aria-label={`Quantity of ${p.name}`} min="0" max={p.stock_quantity} value={cart[p.id]} onChange={e => setQty(p, Math.floor(+e.target.value))} />
          <button onClick={() => setQty(p, 0)}>Remove</button></div>)}
        {items.length > 0 && (shipping === null ? <p>Checkout is not open yet.</p> : <>
          <p>Subtotal {inr(subtotal)}, shipping {inr(shipping)}</p><p className="price">Total {inr(subtotal + shipping)}</p>
          <a
            className="whatsapp-cart-btn"
            href={whatsappUrl(
              `Hello Gau Tantra Farm, I would like to book these items via WhatsApp:\\n${items.map(p => `• ${p.name} × ${cart[p.id]} — ${inr(Number(p.sale_price ?? p.price ?? 0) * cart[p.id])}`).join('\\n')}\\nSubtotal: ${inr(subtotal)}\\nShipping: ${inr(shipping)}\\nTotal: ${inr(subtotal + shipping)}\\nPlease confirm availability and booking details.`
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            ☏ Book this cart via WhatsApp
          </a>
          {page === 'cart' ? <a className="button" href="#/checkout">Go to checkout</a> : !session ? <p><a href="#/account">Log in</a> to place your order.</p> : <form key={saved?.id} onSubmit={order}>
            <input name="name" defaultValue={saved?.name} placeholder="Full name" autoComplete="name" required />
            <input name="phone" defaultValue={saved?.phone} placeholder="10-digit mobile" pattern="[6-9][0-9]{9}" required />
            <input name="email" type="email" defaultValue={session?.user.email || ''} placeholder="Email" required />
            <input name="line" defaultValue={saved?.line} placeholder="Address" autoComplete="street-address" required />
            <input name="city" defaultValue={saved?.city} placeholder="City" required />
            <input name="state" defaultValue={saved?.state} placeholder="State" required />
            <input name="pin" defaultValue={saved?.pin} placeholder="PIN code" pattern="[1-9][0-9]{5}" required />
            <button disabled={busy}>Place cash on delivery order</button></form>}
        </>)}</section>}

      {page === 'account' && <section className="account-screen">
        <div className="account-panel">
          <div className="account-brand">
            <img src="/logo.webp" alt="Gau Tantra Farm logo" />
            <p className="eyebrow">NATURAL • CIRCULAR • SUSTAINABLE</p>
          </div>
          <h2>{session ? 'Welcome back' : 'Welcome to Gau Tantra Farm'}</h2>
          <p className="account-intro">{session ? 'Your farm store account, orders and saved addresses.' : 'Create your account or log in to place orders, save addresses and track your orders.'}</p>
          {session ? <div className="account-signed-in">
            <p>Signed in as <strong>{session.user.email}</strong></p>
            <a className="account-secondary-link" href="#/addresses">Manage profile &amp; saved addresses</a>
            <button className="account-primary" type="button" disabled={busy} onClick={async () => {
              if (!db) return;
              setBusy(true);
              const { error } = await db.auth.signOut();
              setBusy(false);
              setMsg(error ? error.message : 'You have logged out.');
              if (!error) location.hash = '/account';
            }}>{busy ? 'Please wait...' : 'Log out'}</button>
            <h3>My Previous Orders</h3>
            {!orders.length && <p>No orders yet.</p>}
            {orders.map(o => <div className="account-order-row" key={o.id}>
              <a href={`#/order/${o.order_number}`}>Order #{o.order_number}</a>
              <span>{inr(Number(o.total_amount))} · {o.order_status}</span>
            </div>)}
          </div> : <>
            <div className="account-tabs" role="tablist" aria-label="Account access">
              <button type="button" role="tab" aria-selected={authMode === 'login'} className={authMode === 'login' ? 'active' : ''} onClick={() => { setAuthMode('login'); setMsg(''); }}>Login</button>
              <button type="button" role="tab" aria-selected={authMode === 'register'} className={authMode === 'register' ? 'active' : ''} onClick={() => { setAuthMode('register'); setMsg(''); }}>Create Account</button>
            </div>
            <form className="account-form" onSubmit={login}>
              {authMode === 'register' && <>
                <label htmlFor="auth-name">Full name</label>
                <input id="auth-name" autoComplete="name" value={authName} onChange={e => setAuthName(e.target.value)} placeholder="Enter your full name" required />
                <label htmlFor="auth-phone">Mobile number</label>
                <input id="auth-phone" type="tel" autoComplete="tel-national" inputMode="numeric" value={authPhone} onChange={e => setAuthPhone(e.target.value)} placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" required />
              </>}
              <label htmlFor="auth-email">Email address</label>
              <input id="auth-email" type="email" autoComplete="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="Email address" required />
              <label htmlFor="auth-password">Password</label>
              <input id="auth-password" type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength={8} value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="At least 8 characters" required />
              <button className="account-primary" disabled={busy}>{busy ? 'Please wait...' : authMode === 'register' ? 'Create Account' : 'Login'}</button>
            </form>
            {msg && <p className="account-message" role="status">{msg}</p>}
            <p className="account-switch-copy">{authMode === 'login' ? 'New to Gau Tantra Farm?' : 'Already have an account?'} <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setMsg(''); }}>{authMode === 'login' ? 'Create a new account' : 'Log in'}</button></p>
            <div className="account-benefits">
              <div><span aria-hidden="true">▣</span><small>Place<br/>Orders</small></div>
              <div><span aria-hidden="true">⌖</span><small>Save<br/>Addresses</small></div>
              <div><span aria-hidden="true">▤</span><small>Track<br/>Orders</small></div>
            </div>
          </>}
        </div>
      </section>}

      {!['', 'products', 'cart', 'checkout', 'account'].includes(page) && <Pages page={page} arg={arg} db={db} uid={session?.user.id} products={products} orders={orders} refresh={refresh} add={p => setQty(p, (cart[p.id] ?? 0) + 1)} />}
    </main>
    <a
      className="whatsapp-float"
      href={whatsappUrl('Hello Gau Tantra Farm, I have a question about your products and bookings. Please help me.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Gau Tantra Farm on WhatsApp"
      title="Chat with us on WhatsApp"
    >
      <span className="whatsapp-float-icon" aria-hidden="true">☏</span>
      <span className="whatsapp-float-label">Chat with us</span>
    </a>
    <footer><div><h2>Gau Tantra Farm</h2><p>A natural cow-based farming system. Natural • Circular • Sustainable.</p></div><div><strong>Visit us</strong><p>House No. 429, Ankit Farm House, Khopoli–Pali Road, Gondhav Phata, NH-43, Nanose Dudhane Wadi, Raigad District, Maharashtra – 410205.</p></div><div><strong>Get in touch</strong><p><a href="mailto:gautantrafarm@gmail.com">gautantrafarm@gmail.com</a><br/><a href="tel:+918097735306">+91 80977 35306</a></p><a href="#/contact">Contact Gau Tantra →</a></div><small>© {new Date().getFullYear()} Gau Tantra Farm. All rights reserved.</small></footer>
  </>;
}
createRoot(document.getElementById('root')!).render(<App />);
