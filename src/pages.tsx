import { FormEvent, useEffect, useState } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';

type Props = { page: string; arg?: string; db: SupabaseClient | null; uid?: string; products: any[]; orders: any[]; add: (p: any) => void; refresh: () => void };
const inr = (n: number) => '₹' + Number(n).toLocaleString('en-IN');
const values = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; };
const statuses = ['placed', 'processing', 'dispatched', 'delivered', 'cancelled'];

export default function Pages({ page, arg, db, uid, products, orders, add, refresh }: Props) {
  const [rows, setRows] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [edit, setEdit] = useState<any>({});
  const [note, setNote] = useState('');
  const table = page === 'addresses' ? 'addresses' : page === 'wishlist' ? 'wishlists' : page === 'order' ? 'order_items' : page === 'admin' && arg === 'customers' ? 'profiles' : '';
  const reload = async () => {
    if (!db || !uid) return;
    setProfile((await db.from('profiles').select('*').eq('id', uid).single()).data);
    if (table) setRows((await db.from(table).select('*')).data ?? []);
  };
  useEffect(() => { setRows([]); setNote(''); setEdit({}); reload(); }, [page, arg, uid]);
  async function run(q: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await q;
    setNote(error ? error.message : 'Saved.');
    if (!error) { reload(); refresh(); }
    return !error;
  }

  if (page === 'about') return <section className="story-page">
    <p className="eyebrow">OUR STORY • GAU TANTRA FARM</p><h1>Growing a more thoughtful relationship with the Cows.</h1>
    <img className="story-hero" src="/images/gau-tantra-farm-story.jpeg" alt="Gau Tantra Farm and its cow-based farming approach"/>
    <h2>About Gau Tantra</h2>
    <p>Gau Tantra Farm was established after COVID-19 near Khopoli, Maharashtra, strategically located between Mumbai and Pune, approximately 90 kilometres from each city.</p>
    <p>The farm is situated along the National Highway-43 connecting Mumbai and Pune, with convenient connectivity towards Goa.</p>
    <p>We started this farm with a simple idea of making meaningful use of our land. Initially, it was something we started out of interest, but over time, we realised that caring for cows and developing a sustainable agricultural ecosystem was a much more meaningful and serious responsibility.</p>
    <h2>Our approach</h2><p>Gau Tantra, we believe that caring for cows is a meaningful connection between humans, animals and nature.

Our farm is a place where people can experience the joy of being around cows, learn about their behaviour, understand their daily care and discover the importance of traditional cow-care practices.

We encourage visitors to connect with cows through activities such as cow cuddling, feeding and learning about their everyday needs. Our aim is to create awareness, spread knowledge about responsible cow care and provide a peaceful, nature-connected experience.

Along with our cow-care activities, we also make use of natural farm resources to create products such as vermicompost and cow dung cakes.

Gau Tantra is more than a farm — it is a place to connect with cows, learn about them and experience the joy of caring for them.</p>
    <div className="story-callout"><h2>Natural. Circular. Sustainable.</h2><p>Our aim is to keep learning, improve our practices and make useful cow-based farm products available to people who value natural approaches to agriculture and soil care.</p><a className="button" href="#/products">Explore our products</a></div>
  </section>;
  if (page === 'farm') return <section className="story-page">
    <p className="eyebrow">KHOPOLI, Raigad, MAHARASHTRA</p><h1>Welcome to Gau Tantra Farm.</h1>
    <img className="story-hero" src="/images/gau-tantra-herd.webp" alt="Cows at Gau Tantra Farm"/>
    <h2>A place to connect with cows, nature and traditional cow care.</h2>
    <p>Located near Khopoli on the Mumbai–Pune route, Gau Tantra Farm is a place dedicated to caring for cows, celebrating their importance and creating meaningful connections between people and cattle.

One of the special attractions of our farm is the Vechur cow, a rare indigenous cattle breed originating from Kerala and recognised as one of the world's smallest cattle breeds. Vechur cattle are valued for their unique characteristics and their traditional significance in Ayurveda.

At Gau Tantra, we encourage visitors to experience the joy of cow cuddling, learn about cow behaviour, understand their daily care and discover the importance of preserving indigenous cattle breeds.

Alongside our cow-care activities, we also prepare natural products such as vermicompost and cow dung cakes, making thoughtful use of resources from our farm.

We welcome you to visit Gau Tantra, spend time with our cows, learn about traditional cow care and experience the special bond between humans and animals.

Come closer to cows. Discover their world. Experience Gau Tantra.</p><a className="button" href="#/contact">Contact the farm</a>
  </section>;
  if (page === 'contribution') return <section className="story-page contribution-page">
    <div className="contribution-hero">
      <p className="eyebrow">BE PART OF THE JOURNEY</p>
      <h1>Spend a day at Gau Tantra Farm.</h1>
      <p className="contribution-lead">Experience farm life. Connect with nature. Spend time with our cows.</p>
      <p>We welcome individuals, families and nature lovers to spend a peaceful day at our farm near Khopoli, Maharashtra. Enjoy time with our cows, explore the farm environment and make use of the available visitor facilities. Tea and snacks will be provided during your visit.</p>
      <div className="contribution-welcome"><strong>Your visit is free. Your contribution is optional.</strong><span>There is no entry fee or compulsory payment. If you feel connected to our work and would like to support the care of our cows, you are welcome to contribute voluntarily.</span></div>
      <a className="button contribution-cta" href="https://wa.me/918097735306?text=Hello%2C%20I%20would%20like%20to%20plan%20a%20visit%20to%20Gau%20Tantra%20Farm." target="_blank" rel="noopener noreferrer">Plan your farm visit</a>
    </div>

    <div className="contribution-section-heading">
      <p className="eyebrow">VOLUNTARY SUPPORT</p>
      <h2>Ways to support our cows</h2>
      <p>Choose a contribution only if you wish. Every option is voluntary and helps us care for the animals at the farm.</p>
    </div>

    <div className="contribution-options">
      <article className="contribution-card">
        <div className="contribution-card-icon" aria-hidden="true">🌿</div>
        <p className="eyebrow">DAILY COW CARE</p>
        <h3>Feed the Cows</h3>
        <p>Help provide grass and fodder for the daily feeding of our cows.</p>
        <div className="contribution-prices">
          <div><span>One day</span><strong>₹10</strong></div>
          <div><span>One month · 30 days</span><strong>₹300</strong></div>
          <div><span>One year · 365 days</span><strong>₹3,650</strong></div>
        </div>
        <a className="contribution-card-link" href="https://wa.me/918097735306?text=Hello%2C%20I%20would%20like%20to%20know%20more%20about%20supporting%20daily%20cow%20feeding." target="_blank" rel="noopener noreferrer">Know more about cow feeding ↗</a>
      </article>

      <article className="contribution-card contribution-card-featured">
        <div className="contribution-card-icon" aria-hidden="true">🐄</div>
        <p className="eyebrow">LONG-TERM CARE</p>
        <h3>Adopt a Cow</h3>
        <p>Support the care and well-being of one cow through our cow adoption initiative. Your contribution supports its food and general maintenance.</p>
        <div className="contribution-amount"><span>Contribution per cow</span><strong>₹25,000</strong></div>
        <a className="contribution-card-link" href="https://wa.me/918097735306?text=Hello%2C%20I%20am%20interested%20in%20the%20cow%20adoption%20initiative.%20Please%20share%20the%20details." target="_blank" rel="noopener noreferrer">Enquire about cow adoption ↗</a>
      </article>

      <article className="contribution-card">
        <div className="contribution-card-icon" aria-hidden="true">🎉</div>
        <p className="eyebrow">CELEBRATE WITH PURPOSE</p>
        <h3>Special Occasions</h3>
        <p>Celebrate a birthday, wedding anniversary or another special day at the farm. Spend time with the cows and enjoy a meaningful farm experience.</p>
        <div className="contribution-amount"><span>Contribution</span><strong>Your choice</strong></div>
        <p className="contribution-small">Any contribution towards cow care is completely voluntary. Please contact us to plan your celebration.</p>
        <a className="contribution-card-link" href="https://wa.me/918097735306?text=Hello%2C%20I%20would%20like%20to%20discuss%20celebrating%20a%20special%20occasion%20at%20Gau%20Tantra%20Farm." target="_blank" rel="noopener noreferrer">Plan a special occasion ↗</a>
      </article>
    </div>

    <section className="contribution-payment" aria-labelledby="contribution-payment-title">
      <div className="contribution-payment-copy">
        <p className="eyebrow">SAFE & SIMPLE UPI PAYMENT</p>
        <h2 id="contribution-payment-title">Contribute online, only if you wish.</h2>
        <p>You can support cow care through any UPI app, including Google Pay, PhonePe, Paytm or BHIM. Scan the QR code or use the Pay Online button. Please enter the amount you wish to contribute.</p>
        <div className="contribution-upi-id"><span>Our UPI ID</span><strong>89168501@ubin</strong><button type="button" onClick={() => { void navigator.clipboard?.writeText('89168501@ubin'); }}>Copy UPI ID</button></div>
        <a className="button contribution-pay-button" href="upi://pay?pa=89168501%40ubin&pn=COW%20CONSCIOUSNESS%20MISSI&cu=INR">Pay Online with UPI ↗</a>
        <p className="contribution-payment-note">After payment, you may share the transaction screenshot with us on WhatsApp for our records. Please do not share your UPI PIN or OTP with anyone.</p>
      </div>
      <div className="contribution-qr-panel">
        <img src="/images/gau-tantra-upi-qr.jpg" alt="Gau Tantra Farm UPI payment QR code" />
        <strong>SCAN &amp; PAY</strong>
        <span>Open your preferred UPI app and scan this code.</span>
        <span className="contribution-qr-apps">BHIM · Google Pay · PhonePe · Paytm</span>
      </div>
    </section>

    <div className="contribution-bottom">
      <p className="eyebrow">YOU ARE WELCOME HERE</p>
      <h2>Your visit matters. Your kindness means more.</h2>
      <p>Whether you visit simply to enjoy the farm, spend time with the cows or support our activities, you are welcome at Gau Tantra Farm. There is no pressure to contribute.</p>
      <a className="button" href="https://wa.me/918097735306?text=Hello%2C%20I%20would%20like%20to%20plan%20a%20visit%20to%20Gau%20Tantra%20Farm." target="_blank" rel="noopener noreferrer">Contact us to plan your visit</a>
      <p className="contribution-contact">Call <a href="tel:+918097735306">+91 80977 35306</a> · Email <a href="mailto:gautantrafarm@gmail.com">gautantrafarm@gmail.com</a></p>
    </div>
  </section>;
  if (page === 'contact') return <section className="story-page contact-page"><p className="eyebrow">WE WOULD LOVE TO HEAR FROM YOU</p><h1>Get in touch with Gau Tantra.</h1>
    <p>Have a question about vermicompost, cow dung products, availability or visiting the farm? Contact us using the details below.</p>
    <div className="contact-card"><h2>Gau Tantra Farm</h2><p><strong>Address</strong><br/>House No. 429, Ankit Farm House, Khopoli–Pali Road, Gondhav Phata, NH-43, Nanose Dudhane Wadi, Raigad District, Maharashtra – 410205.</p>
    <p><strong>Phone</strong><br/><a href="tel:+918097735306">+91 80977 35306</a></p><p><strong>Email</strong><br/><a href="mailto:gautantrafarm@gmail.com">gautantrafarm@gmail.com</a></p>
    <a className="button" href="https://www.google.com/maps/place/Gau+Tantra/@18.6923445,73.2949607,21z/data=!4m6!3m5!1s0x3be8050007cdcf35:0xd0a59d99c3b0e032!8m2!3d18.692361!4d73.2949624!16s%2Fg%2F11wx6zlks7?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D">Find us on Google Maps</a></div>
  </section>;
  if (page === 'product') {
    const p = products.find(x => x.slug === arg);
    if (!p) return <section><p>Product not found. <a href="#/products">See all products</a></p></section>;
    return <section><h1>{p.name}</h1>{p.image_url && <img className="photo" src={p.image_url} alt={p.name} />}
      <p>{p.description}</p><p>{p.weight}</p><p className="price">{p.price ? inr(p.sale_price ?? p.price) : 'Price coming soon'}</p>
      <div className="row"><button disabled={!p.price || !p.stock_quantity} onClick={() => { add(p); setNote('Added to cart.'); }}>Add to cart</button>
        {uid && <button onClick={() => run(db!.from('wishlists').upsert({ product_id: p.id }))}>Save to wishlist</button>}</div><p role="status">{note}</p></section>;
  }
  if (!['farm', 'wishlist', 'addresses', 'order', 'admin'].includes(page)) return <section><h1>Page not found</h1><a href="#/">Go home</a></section>;
  if (!uid) return <section><p><a href="#/account">Log in</a> to see this page.</p></section>;

  if (page === 'wishlist') return <section><h1>Wishlist</h1>{!rows.length && <p>Nothing saved yet. <a href="#/products">Browse products</a></p>}
    {rows.map(w => { const p = products.find(x => x.id === w.product_id); return p && <div className="row" key={p.id}><a href={`#/product/${p.slug}`}>{p.name}</a>
      <button onClick={() => run(db!.from('wishlists').delete().eq('product_id', p.id))}>Remove</button></div>; })}</section>;

  if (page === 'addresses') return <section><h1>Profile and addresses</h1><p role="status">{note}</p>
    {profile && <form onSubmit={e => run(db!.from('profiles').update(values(e)).eq('id', uid))}>
      <input name="full_name" placeholder="Full name" defaultValue={profile.full_name ?? ''} /><input name="email" type="email" placeholder="Email" defaultValue={profile.email ?? ''} /><button>Save profile</button></form>}
    <h2>Saved addresses</h2>{rows.map(a => <div className="row" key={a.id}><span>{a.name}, {a.line}, {a.city}, {a.state} {a.pin}</span><button onClick={() => run(db!.from('addresses').delete().eq('id', a.id))}>Delete</button></div>)}
    <form onSubmit={async e => { const f = e.currentTarget; if (await run(db!.from('addresses').insert(values(e)))) f.reset(); }}>
      {['name', 'phone', 'line', 'city', 'state', 'pin'].map(k => <input key={k} name={k} placeholder={k === 'line' ? 'Address' : k === 'pin' ? 'PIN code' : k[0].toUpperCase() + k.slice(1)} required />)}<button>Add address</button></form></section>;

  if (page === 'order') {
    const o = orders.find(x => String(x.order_number) === arg);
    if (!o) return <section><p>Order not found.</p></section>;
    const a = o.shipping_address;
    return <section><h1>Order {o.order_number}</h1><p>Status: {o.order_status}. Cash on delivery, payment {o.payment_status}.</p>
      {rows.filter(i => i.order_id === o.id).map(i => <p key={i.id}>{i.product_name} × {i.quantity} at {inr(i.unit_price)}</p>)}
      <p>Shipping {inr(o.shipping_charge)}</p><p className="price">Total {inr(o.total_amount)}</p><p>Deliver to {a.name}, {a.line}, {a.city}, {a.state} {a.pin}. Mobile {a.phone}</p></section>;
  }

  if (profile?.role !== 'admin') return <section><p>This area is for administrators.</p></section>;
  const low = products.filter(p => p.stock_quantity < 10);
  return <div className="admin"><aside>{['', 'products', 'orders', 'customers', 'settings'].map(t => <a key={t} href={`#/admin/${t}`}>{t || 'dashboard'}</a>)}</aside><section>
    <p role="status">{note}</p>
    {!arg && <><h1>Dashboard</h1><p>Collected revenue {inr(orders.filter(o => o.payment_status === 'paid').reduce((t, o) => t + Number(o.total_amount), 0))}</p>
      {statuses.map(s => <p key={s}>{s}: {orders.filter(o => o.order_status === s).length}</p>)}
      <p>Active products: {products.length}. Low stock: {low.map(p => `${p.name} (${p.stock_quantity})`).join(', ') || 'none'}</p></>}
    {arg === 'products' && <><h1>Products and stock</h1>
      {products.map(p => <div className="row" key={p.id}><span>{p.name}, stock {p.stock_quantity}</span><button onClick={() => setEdit(p)}>Edit</button>
        <button onClick={() => run(db!.from('products').update({ is_active: false }).eq('id', p.id))}>Deactivate</button></div>)}
      <h2>{edit.id ? `Edit ${edit.name}` : 'Add product'}</h2>
      <form key={edit.id ?? 'new'} onSubmit={async e => {
        const v: any = values(e); for (const k of ['price', 'sale_price', 'image_url']) v[k] = v[k] || null;
        if (await run(edit.id ? db!.from('products').update(v).eq('id', edit.id) : db!.from('products').insert(v))) setEdit({});
      }}>{['name', 'slug', 'description', 'weight', 'price', 'sale_price', 'stock_quantity', 'image_url'].map(k =>
        <label key={k}>{k.replace('_', ' ')}<input name={k} defaultValue={edit[k] ?? ''} required={['name', 'slug', 'stock_quantity'].includes(k)} type={/price|stock/.test(k) ? 'number' : 'text'} step={/price/.test(k) ? '0.01' : undefined} /></label>)}<button>Save product</button></form></>}
    {arg === 'orders' && <><h1>Orders and payments</h1>{orders.map(o => <div className="row" key={o.id}><a href={`#/order/${o.order_number}`}>Order {o.order_number}</a><span>{inr(o.total_amount)}, {o.payment_status}</span>
      <select aria-label="Order status" value={o.order_status} disabled={o.order_status === 'cancelled'} onChange={e => run(db!.from('orders').update({ order_status: e.target.value }).eq('id', o.id))}>{statuses.map(s => <option key={s}>{s}</option>)}</select>
      {o.payment_status === 'pending' && o.order_status === 'delivered' && <button onClick={() => run(db!.from('orders').update({ payment_status: 'paid' }).eq('id', o.id))}>Mark cash collected</button>}</div>)}</>}
    {arg === 'customers' && <><h1>Customers</h1>{rows.map(c => <p key={c.id}>{c.full_name || 'No name'}, {c.phone}, {orders.filter(o => o.user_id === c.id).length} orders</p>)}</>}
    {arg === 'settings' && <><h1>Shipping settings</h1><form onSubmit={e => { const v = values(e); run(db!.from('settings').update({ shipping_charge: v.shipping_charge, cod_enabled: v.cod === 'on' }).eq('id', true)); }}>
      <label>Flat shipping charge<input name="shipping_charge" type="number" min="0" step="0.01" required /></label>
      <label><input name="cod" type="checkbox" /> Allow cash on delivery</label><button>Save settings</button></form></>}
  </section></div>;
}
