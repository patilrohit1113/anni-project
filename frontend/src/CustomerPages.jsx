import { useState } from 'react';
import { LazyMotion, domAnimation, m, MotionConfig } from 'motion/react';
import Brand from './Brand';

function MemberMotion({ children, className }) {
  return <MotionConfig reducedMotion="user"><LazyMotion features={domAnimation}>
    <m.div className={className} initial={{ y: 10 }} animate={{ y: 0 }} transition={{ duration: 0.24 }}>
      {children}
    </m.div>
  </LazyMotion></MotionConfig>;
}

export function AuthPage({ signup, verify, restart, submit, busy, feedback }) {
  const [showPassword, setShowPassword] = useState(false);
  return <section className="shell member-layout" aria-labelledby="member-title">
    <div className="member-editorial">
      <img src="/hoodui-campaign.jpg" alt="" width="1536" height="1024" />
      <div><p className="eyebrow">ANNI CLOTHING</p><h2>Your style starts here.</h2><p>Save the pieces you love and return to your shopping bag whenever you’re ready.</p></div>
    </div>
    <MemberMotion className="member-panel">
      <Brand link={false} />
      <p className="eyebrow">YOUR ANNI ACCOUNT</p>
      <h1 id="member-title">{verify ? 'Check your email' : signup ? 'Create an account' : 'Welcome back'}</h1>
      <p>{verify ? 'Enter the six-digit code sent to your email. The code expires in five minutes.' : signup ? 'Enter your details to join Anni.' : 'Sign in to open your customer dashboard.'}</p>
      <form className="account-form" onSubmit={submit}>
        {verify ? <label>Verification code<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label> : <>
        {signup && <div className="form-row">
          <label>First name<input name="first_name" autoComplete="given-name" maxLength={150} required /></label>
          <label>Last name<input name="last_name" autoComplete="family-name" maxLength={150} required /></label>
        </div>}
        <label>Username<input name="username" autoComplete="username" maxLength={150} required /></label>
        {signup && <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
        <label>Password<span className="password-field">
          <input name="password" type={showPassword ? 'text' : 'password'} autoComplete={signup ? 'new-password' : 'current-password'} required />
          <button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button>
        </span></label>
        {signup && <label>Confirm password<input name="confirm_password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required /></label>}
        </>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : verify ? 'Verify and sign in' : signup ? 'Create account' : 'Sign in'} <span aria-hidden="true">→</span></button>
      </form>
      <p className="member-feedback" role="status">{feedback}</p>
      {verify ? <button className="secondary" disabled={busy} onClick={restart}>Start a new sign-in</button> :
      <p>{signup ? 'Already have an account? ' : 'New to Anni? '}<a className="text-link" href={signup ? '#sign-in' : '#sign-up'} onClick={restart}>{signup ? 'Sign in' : 'Create an account'}</a></p>}
    </MemberMotion>
  </section>;
}

export function Dashboard({ account, savedCount, bagCount, signOut, updateProfile, feedback, busy, tab }) {
  const name = account.first_name || account.username;
  return <section className="shell dashboard" aria-labelledby="dashboard-title">
    <header className="dashboard-hero">
      <div className="member-avatar" aria-hidden="true">{name.slice(0, 1).toUpperCase()}</div>
      <div><p className="eyebrow">MY ANNI</p><h1 id="dashboard-title">Hi, {name}.</h1><p>{account.email || account.username}</p></div>
      <button className="secondary" onClick={signOut}>Sign out</button>
    </header>
    <nav className="dashboard-nav" aria-label="Customer dashboard">
      <a href="#account" aria-current={tab === 'overview' ? 'page' : undefined}>Overview</a>
      <a href="#account/profile" aria-current={tab === 'profile' ? 'page' : undefined}>Profile</a>
      <a href="#account/orders" aria-current={tab === 'orders' ? 'page' : undefined}>Orders</a>
    </nav>
    <p className="member-feedback" role="status">{feedback}</p>
    <MemberMotion key={tab}>{tab === 'profile' ? <div className="dashboard-panel">
      <h2>Your profile</h2><p>Edit the name shown on your Anni account.</p>
      <form className="account-form" onSubmit={updateProfile}>
        <div className="form-row">
          <label>First name<input name="first_name" defaultValue={account.first_name} autoComplete="given-name" maxLength={150} required /></label>
          <label>Last name<input name="last_name" defaultValue={account.last_name} autoComplete="family-name" maxLength={150} required /></label>
        </div>
        <button className="primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      </form>
    </div> : tab === 'orders' ? <div className="dashboard-panel">
      <h2>Your orders</h2><p>Online ordering is currently unavailable. Order history and tracking will appear here once checkout launches.</p><a className="secondary" href="#shop">Explore the collection →</a>
    </div> : <div className="dashboard-cards">
      <a className="dashboard-card" href="#favourites"><span className="dashboard-card-icon" aria-hidden="true">♡</span><strong>Favourites</strong><span>{savedCount} saved on this device</span><span className="text-link">View favourites →</span></a>
      <a className="dashboard-card" href="#bag"><span className="dashboard-card-icon" aria-hidden="true">▤</span><strong>Shopping bag</strong><span>{bagCount} items on this device</span><span className="text-link">View bag →</span></a>
      <a className="dashboard-card" href="#account/profile"><span className="dashboard-card-icon" aria-hidden="true">◎</span><strong>Profile</strong><span>Manage your account details</span><span className="text-link">Edit profile →</span></a>
    </div>}</MemberMotion>
  </section>;
}
