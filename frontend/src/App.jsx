import { useEffect, useRef, useState } from 'react';
import './hoodui.css';
import './anni-account.css';
import { lazy, Suspense } from 'react';
import Brand from './Brand';
import CampaignMedia from './CampaignMedia';

const themes = [
  ['light', 'Light'], ['dark', 'Dark'], ['midnight', 'Midnight'], ['ember', 'Ember'],
];

function ThemeSelect({ theme, changeTheme }) {
  return <select className="theme-select" aria-label="Colour theme" value={theme} onChange={(event) => changeTheme(event.target.value)}>
    {themes.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
  </select>;
}

const AuthPage = lazy(() => import('./CustomerPages').then((module) => ({ default: module.AuthPage })));
const Dashboard = lazy(() => import('./CustomerPages').then((module) => ({ default: module.Dashboard })));

const sampleCatalog = [
  { id: 'hoodie', title: 'The Afterdark Hoodie', type: 'Hoodies', collection: 'men', color: 'Onyx Black', price: 2499, badge: 'BEST SELLER' },
  { id: 'tee', title: 'The Core Oversized Tee', type: 'T-shirts', collection: 'women', color: 'Ash Grey', price: 1199, badge: 'NEW' },
  { id: 'crewneck', title: 'The District Sweatshirt', type: 'Sweatshirts', collection: 'boys', color: 'Washed Charcoal', price: 1999 },
  { id: 'jacket', title: 'The Nightshift Varsity', type: 'Jackets', collection: 'girls', color: 'Midnight / Stone', price: 3499, badge: 'LIMITED' },
  { id: 'harbour-polo', title: 'Harbour Cotton Polo', type: 'Polo shirts', collection: 'men', color: 'Deep Navy', price: 1399, badge: 'NEW', image: '/anni-harbour-polo.jpg' },
  { id: 'sage-cropped-hoodie', title: 'Sage Cropped Hoodie', type: 'Hoodies', collection: 'women', color: 'Soft Sage', price: 1899, image: '/anni-sage-cropped-hoodie.jpg' },
  { id: 'rust-play-tee', title: 'Everyday Play Tee', type: 'T-shirts', collection: 'boys', color: 'Burnt Orange', price: 699, badge: 'NEW', image: '/anni-rust-play-tee.jpg' },
  { id: 'lavender-weekend-sweatshirt', title: 'Weekend Sweatshirt', type: 'Sweatshirts', collection: 'girls', color: 'Soft Lavender', price: 1099, image: '/anni-lavender-weekend-sweatshirt.jpg' },
];
const collections = [
  { id: 'men', label: 'Men' }, { id: 'women', label: 'Women' },
  { id: 'kids', label: 'Kids' },
  { id: 'boys', label: 'Boys' }, { id: 'girls', label: 'Girls' },
];
const belongsTo = (item, collection) => !collection || item.collection === 'all' ||
  (collection === 'kids' ? item.collection === 'boys' || item.collection === 'girls' : item.collection === collection);
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const money = (value) => rupees.format(value);
function picture(item) {
  if (item.image) return item.image;
  const sample = sampleCatalog.find((entry) => entry.id === item.id);
  return sample ? sample.image || '/hoodui-' + item.id + '.jpg' : '';
}
const csrf = () => document.cookie.split('; ').find((part) => part.startsWith('csrftoken='))?.slice(10) || '';
const icons = {
  search: 'M21 21l-4.4-4.4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  person: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z',
  bag: 'M5 7h14l2 14H3L5 7Zm4 2V6a3 3 0 0 1 6 0v3',
  close: 'm6 6 12 12M6 18 18 6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
};
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}
function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem('hoodui-' + key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem('hoodui-' + key, JSON.stringify(value)); } catch { /* Storage is optional. */ }
  }, [key, value]);
  return [value, setValue];
}
function Modal({ title, children, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="dialog-heading" onCancel={close}>
    <div className="modal-inner"><div className="modal-heading"><h2 id="dialog-heading">{title}</h2><button className="icon" aria-label="Close" onClick={close}><Icon name="close" /></button></div>{children}</div>
  </dialog>;
}
function App() {
  const [savedTheme, setTheme] = useStored('theme', 'dark');
  const theme = themes.some(([value]) => value === savedTheme) ? savedTheme : 'dark';
  const [cart, setCart] = useStored('cart', []);
  const [saved, setSaved] = useStored('saved', []);
  const [recent, setRecent] = useStored('recent', []);
  const [filter, setFilter] = useState('All products');
  const [sort, setSort] = useState('featured');
  const [panel, setPanel] = useState('');
  const [query, setQuery] = useState('');
  const [catalog, setCatalog] = useState(sampleCatalog);
  const [hash, setHash] = useState(location.hash);
  const collection = collections.find((entry) => hash === '#collection/' + entry.id);
  const product = catalog.find((item) => hash === '#product/' + item.id);
  const categories = ['All products', ...new Set(catalog.map((item) => item.type))];
  const [size, setSize] = useState('');
  const [notice, setNotice] = useState('');
  const signup = hash === '#sign-up';
  const authRoute = signup || hash === '#sign-in';
  const dashboardRoute = hash === '#account' || hash.startsWith('#account/');
  const shoppingRoute = hash === '#bag' ? 'bag' : hash === '#favourites' ? 'wishlist' : '';
  const dashboardTab = hash === '#account/profile' ? 'profile' : hash === '#account/orders' ? 'orders' : 'overview';
  const [account, setAccount] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [otpRequired, setOtpRequired] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load(endpoint) {
      const response = await fetch('/api/accounts/' + endpoint + '/', { signal: controller.signal });
      if (!response.ok) throw new Error('Service unavailable');
      return response.json();
    }
    load('catalog').then((data) => setCatalog(data.products)).catch(() => {});
    load('session').then((data) => setAccount(data.user)).catch(() => {}).finally(() => {
      if (!controller.signal.aborted) setSessionReady(true);
    });
    return () => controller.abort();
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    const changePage = () => {
      setHash(location.hash);
      setSize('');
    };
    window.addEventListener('hashchange', changePage);
    return () => window.removeEventListener('hashchange', changePage);
  }, []);
  useEffect(() => {
    if (product) {
      setRecent((items) => [product.id, ...items.filter((id) => id !== product.id)].slice(0, 4));
      window.scrollTo(0, 0);
    } else if (location.hash === '#shop' || location.hash === '#story') {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
  }, [product, setRecent]);
  useEffect(() => {
    if (authRoute || dashboardRoute || shoppingRoute) window.scrollTo(0, 0);
    if (collection || ['#shop', '#story', '#new', '#help', '#lookbook'].includes(hash)) {
      document.getElementById(collection ? 'shop' : hash.slice(1))?.scrollIntoView();
    }
    const title = dashboardRoute ? 'My account' : authRoute ? signup ? 'Create an account' : 'Sign in' : shoppingRoute ? shoppingRoute === 'bag' ? 'Shopping bag' : 'Favourites' : product?.title || collection?.label;
    document.title = title ? title + ' | Anni Clothing' : 'Anni Clothing — Everyday Essentials';
  }, [authRoute, collection, dashboardRoute, hash, product, shoppingRoute, signup]);
  useEffect(() => {
    if (account && authRoute) location.replace('#account');
  }, [account, authRoute]);
  const activeCart = cart.filter((line) => catalog.some((item) => item.id === line.id));
  const total = activeCart.reduce((sum, line) => sum + catalog.find((item) => item.id === line.id).price * line.qty, 0);
  const count = activeCart.reduce((sum, line) => sum + line.qty, 0);
  const shipping = total < 1999 && total > 0 ? 99 : 0;
  const visible = catalog.filter((item) => belongsTo(item, collection?.id) && (filter === categories[0] || item.type === filter))
    .sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0);
  const suggestions = catalog.filter((item) => [item.title, item.type, item.color].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const newArrivals = catalog.filter((item) => item.badge?.toUpperCase() === 'NEW').slice(0, 4);
  function view(item) { setPanel(''); location.hash = 'product/' + item.id; }
  function changeCart(id, option, change) {
    const item = catalog.find((entry) => entry.id === id);
    setCart((lines) => {
      const line = lines.find((entry) => entry.id === id && entry.size === option);
      if (change > 0 && item.stock && (line?.qty || 0) + change > item.stock[option]) return lines;
      if (!line) return change > 0 ? [...lines, { id, size: option, qty: change }] : lines;
      return lines.map((entry) => entry === line ? { ...entry, qty: entry.qty + change } : entry).filter((entry) => entry.qty > 0);
    });
  }
  function add(checkout = false) {
    if (!size) { setNotice('Choose a size first.'); return; }
    if (product.stock && product.stock[size] <= (cart.find((line) => line.id === product.id && line.size === size)?.qty || 0)) {
      setNotice('There are no more units available in this size.');
      return;
    }
    changeCart(product.id, size, 1);
    setNotice(product.title + ' added to your bag.');
    if (checkout) setPanel('checkout');
  }
  async function auth(event) {
    event.preventDefault();
    setBusy(true);
    setFeedback('');
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const path = signup ? 'register' : otpRequired ? 'session/verify' : 'session/login';
      const response = await fetch('/api/accounts/' + path + '/', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf() }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) {
        setFeedback(Object.values(result).flat().filter((value) => typeof value === 'string').join(' ') || 'Check your details and try again.');
      } else if (signup) {
        location.hash = 'sign-in';
        setFeedback('Account created. Sign in to continue.');
      } else if (result.otp_required) {
        setOtpRequired(true);
      } else {
        setOtpRequired(false);
        setAccount(result.user);
      }
    } catch { setFeedback('Account service is unavailable. Try again later.'); }
    finally { setBusy(false); }
  }
  async function signOut() {
    try {
      const response = await fetch('/api/accounts/session/logout/', { method: 'POST', headers: { 'X-CSRFToken': csrf() } });
      if (!response.ok) throw new Error('Sign out failed');
      setAccount(null);
      setFeedback('');
      location.hash = 'sign-in';
    } catch { setFeedback('Sign out failed. Please try again.'); }
  }
  async function updateProfile(event) {
    event.preventDefault();
    setBusy(true);
    setFeedback('');
    try {
      const body = JSON.stringify(Object.fromEntries(new FormData(event.currentTarget)));
      const response = await fetch('/api/accounts/session/profile/', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrf() }, body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.detail);
      setAccount(result.user);
      setFeedback('Profile saved.');
    } catch (error) { setFeedback(error.message || 'Unable to save profile.'); }
    finally { setBusy(false); }
  }
  function cards(items) {
    return <div className="grid">{items.map((item) => <article key={item.id} className="product">
      <div className="media">
        <a href={'#product/' + item.id} aria-label={'View ' + item.title} onClick={() => setPanel('')}>{picture(item) ? <img src={picture(item)} alt={item.color + ' ' + item.type.toLowerCase()} width="512" height="512" loading="lazy" /> : <span className="no-image">Image coming soon</span>}</a>
        {item.badge && <span className="badge">{item.badge}</span>}
        <button className="icon save" aria-label={'Wishlist ' + item.title} aria-pressed={saved.includes(item.id)} onClick={() => setSaved((list) => list.includes(item.id) ? list.filter((id) => id !== item.id) : [...list, item.id])}><Icon name="heart" /></button>
      </div><a className="product-title" href={'#product/' + item.id} onClick={() => setPanel('')}>{item.title}</a><p>{item.color}</p><strong>{money(item.price)}</strong>
    </article>)}</div>;
  }
  function bagLines() {
    return activeCart.map((line) => {
      const item = catalog.find((entry) => entry.id === line.id);
      return <article className="cart-row" key={line.id + line.size}>
        {picture(item) ? <img src={picture(item)} alt="" width="74" height="74" /> : <span />}
        <div><a className="product-title" href={'#product/' + item.id} onClick={() => setPanel('')}>{item.title}</a><p>{line.size} · {item.color} · {money(item.price)}</p></div>
        <div className="quantity">
          <button aria-label={'Decrease ' + item.title} onClick={() => changeCart(item.id, line.size, -1)}>−</button>
          {line.qty}
          <button aria-label={'Increase ' + item.title} disabled={item.stock && line.qty >= item.stock[line.size]} onClick={() => changeCart(item.id, line.size, 1)}>+</button>
        </div>
      </article>;
    });
  }
  function bagTotals() {
    return <dl className="bag-totals"><div><dt>Subtotal</dt><dd>{money(total)}</dd></div><div><dt>Shipping</dt><dd>{shipping ? money(shipping) : 'Free'}</dd></div><div><dt>Total</dt><dd>{money(total + shipping)}</dd></div></dl>;
  }
  const savedProducts = catalog.filter((item) => saved.includes(item.id));
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <div className="announcement">✦ &nbsp; AFTER HOURS COLLECTION &nbsp; / &nbsp; DROP 01</div>
    <header className="site-header"><div className="shell nav">
      <Brand />
      <nav aria-label="Main navigation"><a href="#shop" onClick={() => setFilter(categories[0])}>Shop all</a>{collections.slice(0, 3).map((entry) => <a key={entry.id} href={'#collection/' + entry.id} onClick={() => setFilter(categories[0])}>{entry.label}</a>)}
        <ThemeSelect theme={theme} changeTheme={setTheme} />
      </nav>
      <div className="actions">
        <button className="icon" aria-label="Search" onClick={() => setPanel('search')}><Icon name="search" /></button>
        <a className="icon" href="#favourites" aria-label="Favourites"><Icon name="heart" /></a>
        <a className="icon bag" href="#bag" aria-label={'Shopping bag, ' + count + ' items'}><Icon name="bag" /><span>{count}</span></a>
        <a className="header-account" href={account ? '#account' : '#sign-in'} onClick={() => setFeedback('')}><Icon name="person" />{account ? 'My account' : 'Sign in'}</a>
      </div>
    </div></header>
    <main id="main" tabIndex="-1">
      {dashboardRoute || authRoute ? (
        !sessionReady ? <p className="shell member-loading" role="status">Loading your account…</p> :
        <Suspense fallback={<p className="shell member-loading" role="status">Loading your account…</p>}>
          {account ? <Dashboard account={account} savedCount={savedProducts.length} bagCount={count} signOut={signOut} updateProfile={updateProfile} feedback={feedback} busy={busy} tab={dashboardTab} /> :
          <AuthPage key={signup ? 'signup' : otpRequired ? 'verify' : 'login'} signup={signup} verify={!signup && otpRequired} restart={() => { setOtpRequired(false); setFeedback(''); }} submit={auth} busy={busy} feedback={feedback} />}
        </Suspense>
      ) : shoppingRoute ? <section className="shell shopping-page">
        <div className="shopping-title"><p className="eyebrow">ANNI SHOPPING</p><h1>{shoppingRoute === 'bag' ? 'Your bag' : 'Favourites'}<span>.</span></h1><p>{shoppingRoute === 'bag' ? count + (count === 1 ? ' item in your bag' : ' items in your bag') : savedProducts.length + (savedProducts.length === 1 ? ' saved piece' : ' saved pieces')}</p></div>
        {shoppingRoute === 'bag' && count > 0 ? <div className="bag-layout"><div className="shopping-panel">{bagLines()}</div><aside className="shopping-panel bag-summary" aria-label="Order summary"><h2>Order summary</h2>{bagTotals()}<button className="primary" onClick={() => setPanel('checkout')}>Continue to checkout <Icon name="arrow" /></button></aside></div> :
        shoppingRoute === 'wishlist' && savedProducts.length > 0 ? cards(savedProducts) :
        <div className="shopping-empty"><Icon name={shoppingRoute === 'bag' ? 'bag' : 'heart'} /><h2>{shoppingRoute === 'bag' ? 'Your bag is empty' : 'Save the pieces you love'}</h2><p>{shoppingRoute === 'bag' ? 'Find something you like, choose a size, and add it to your bag.' : 'Tap the heart on a product to find it here later.'}</p><a className="primary" href="#shop" onClick={() => setFilter(categories[0])}>Explore the catalog <Icon name="arrow" /></a></div>}
      </section> : product ? <section className="shell detail">
        <a href="#shop">← Back to shop</a>
        <div className="detail-grid">{picture(product) ? <img src={picture(product)} alt={product.color + ' ' + product.title} width="512" height="512" /> : <span className="no-image">Image coming soon</span>}
          <div><p className="eyebrow">{product.type}</p><h1>{product.title}</h1><p>{product.color}</p><strong>{money(product.price)}</strong>
            <fieldset><legend>Choose your size</legend><div className="filters">{['S', 'M', 'L', 'XL'].map((option) => <button key={option} disabled={product.stock?.[option] === 0} aria-pressed={size === option} onClick={() => { setSize(option); setNotice(''); }}>{option}</button>)}</div></fieldset>
            <details><summary>Size guide</summary><p>Sample chest measurements in inches. S 36, M 40, L 44, XL 48.</p></details>
            <div className="buttons"><button className="primary" onClick={() => add()}>Add to bag <Icon name="bag" /></button><button className="secondary" onClick={() => add(true)}>Buy now</button></div>
          </div></div>
        <h2>Complete the fit</h2>{cards(catalog.filter((item) => item !== product))}
      </section> : <>
        <section className="hero" aria-labelledby="headline">
          <CampaignMedia hero image="/anni-indian-streetwear-campaign-poster.jpg" video="/anni-indian-streetwear-campaign.mp4" alt="A woman wearing a grey hoodie outdoors" />
          <div className="shell hero-content">
            <p className="eyebrow"><i /> DROP 01 / AFTER HOURS</p>
            <h1 id="headline">HOODIES &amp;<br /><em>T-SHIRTS.</em></h1>
            <p>Shop everyday clothing for men, women, and kids.</p>
            <div className="buttons"><a className="primary" href="#shop" onClick={() => setFilter('Hoodies')}>Shop hoodies <Icon name="arrow" /></a><a className="secondary" href="#shop" onClick={() => setFilter('T-shirts')}>Shop T-shirts</a></div>
          </div>
        </section>
        <div className="store-links">
          <nav className="shell" aria-label="Explore Anni"><a href="#new">New arrivals</a><a href="#lookbook">The lookbook</a><a href="#story">About Anni</a><a href="#help">Shopping help</a></nav>
        </div>
        <section id="shop" className="shell shop">
          <div className="section-head"><div><p className="eyebrow">SHOP BY COLLECTION</p><h2>{collection?.label || 'Shop the drop'}<span>.</span></h2></div><label>Sort <select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label></div>
          <nav className="collection-grid" aria-label="Shop by collection">{collections.map((entry) => <a className="collection-link" key={entry.id} href={'#collection/' + entry.id} aria-current={collection === entry ? 'page' : undefined} onClick={() => setFilter(categories[0])}><strong>{entry.label}</strong><span>{catalog.filter((item) => belongsTo(item, entry.id)).length} pieces →</span></a>)}</nav>
          <div className="filters">{categories.map((category) => <button key={category} aria-pressed={category === filter} onClick={() => setFilter(category)}>{category}</button>)}</div>
          {visible.length ? cards(visible) : <p>No products match this collection and filter.</p>}
        </section>
        <section id="new" className="store-section">
          <div className="shell">
            <div className="section-head"><div><p className="eyebrow">JUST IN</p><h2>New arrivals<span>.</span></h2></div><a className="text-link" href="#shop" onClick={() => setFilter(categories[0])}>Shop all →</a></div>
            {newArrivals.length ? cards(newArrivals) : <p>Explore the current catalog while we prepare the next drop.</p>}
          </div>
        </section>
        <section id="lookbook" className="shell lookbook">
          <CampaignMedia image="/anni-lookbook-couple-poster.jpg?v=slow-walk" video="/anni-lookbook-loop.mp4?v=slow-walk" alt="An Indian couple walking side by side, wearing a sage hoodie and a grey T-shirt with dark-red Anni chest prints" />
          <div className="lookbook-copy">
            <p className="eyebrow">THE ANNI LOOKBOOK</p><h2>Off-duty, on your terms.</h2>
            <p>Start with a polo or an oversized tee, then add a hoodie or sweatshirt when the day cools down. Explore the pieces by fit, color, and collection.</p>
            <div className="buttons"><a className="primary" href="#shop" onClick={() => setFilter(categories[0])}>Explore the catalog <Icon name="arrow" /></a><a className="secondary" href="#collection/kids" onClick={() => setFilter(categories[0])}>Shop kids</a></div>
          </div>
        </section>
        {recent.length > 0 && <section className="shell section"><h2>Recently viewed</h2>{cards(recent.map((id) => catalog.find((item) => item.id === id)).filter(Boolean))}</section>}
        <section id="story" className="story"><div className="shell story-grid"><div><p className="eyebrow">OUR STORY</p><h2>Everyday clothing, your way.</h2><p>Anni brings streetwear and everyday basics together for men, women, boys, and girls. Shop by collection or mix pieces across the catalog.</p><a className="secondary" href="#shop">Browse the collection <Icon name="arrow" /></a></div><div className="story-links"><h3>Find your next layer</h3>{['Hoodies', 'T-shirts', 'Sweatshirts', 'Jackets'].filter((category) => categories.includes(category)).map((category) => <a key={category} href="#shop" onClick={() => setFilter(category)}>{category} <Icon name="arrow" /></a>)}</div></div></section>
        <section id="help" className="shell section shopping-help">
          <div><p className="eyebrow">SHOPPING HELP</p><h2>Good to know</h2><p>Find your size, save pieces for later, or manage your Anni account.</p><a className="secondary" href={account ? '#account' : '#sign-in'}>{account ? 'My account' : 'Sign in to Anni'}</a></div>
          <div><details><summary>How do I choose a size?</summary><p>Check the available sizes and size guide on the product page.</p></details><details><summary>Where are my saved items?</summary><p>Open the wishlist from the header or your customer dashboard. Saved items are kept in this browser.</p></details><details><summary>What does shipping cost?</summary><p>The preview checkout uses {money(99)} shipping and applies free shipping on orders of {money(1999)} or more.</p></details><details><summary>Can I place an order today?</summary><p>You can browse and build a shopping bag. Online orders and payment are not yet available.</p></details></div>
        </section>
      </>}
    </main>
    <footer className="footer"><div className="shell store-footer">
      <div><Brand /><p>Everyday essentials · India</p></div>
      <nav aria-label="Shop collections"><strong>Shop</strong>{collections.map((entry) => <a key={entry.id} href={'#collection/' + entry.id} onClick={() => setFilter(categories[0])}>{entry.label}</a>)}</nav>
      <nav aria-label="About and help"><strong>Explore</strong><a href="#new">New arrivals</a><a href="#lookbook">Lookbook</a><a href="#story">About Anni</a><a href="#help">Shopping help</a></nav>
      <nav aria-label="Account links"><strong>Account</strong><a href={account ? '#account' : '#sign-in'}>{account ? 'My account' : 'Sign in'}</a>{!account && <a href="#sign-up">Create account</a>}<ThemeSelect theme={theme} changeTheme={setTheme} /></nav>
    </div></footer>
    <div role="status" className="sr-only">{notice}</div>
    {notice && <button className="notice" aria-label={notice + ' Dismiss notification.'} onClick={() => setNotice('')}>{notice} <Icon name="close" /></button>}
    {panel && <Modal close={() => setPanel('')} title={{ search: 'Search Anni', checkout: 'Checkout' }[panel]}>
      {panel === 'search' && <><label>Search products<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try hoodies or Ash Grey" /></label><ul className="results">{suggestions.map((item) => <li key={item.id}><button onClick={() => view(item)}>{item.title}<Icon name="arrow" /></button></li>)}</ul>{!suggestions.length && <p>No matching products.</p>}</>}
      {panel === 'checkout' && <>
        {!count && <p>Your bag is empty.</p>}
        {bagLines()}
        {count > 0 && <>{bagTotals()}<p className="feedback">Checkout preview. Payment and order placement are currently unavailable.</p></>}
      </>}
    </Modal>}
  </>;
}
export default App;
