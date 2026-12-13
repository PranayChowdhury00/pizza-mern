import { useEffect, useRef, useState } from 'react';
import { post } from '../api.js';

const GID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function GoogleBtn({ onDone, onError }) {
  const ref = useRef();
  useEffect(() => {
    if (!GID) return;
    const init = () => {
      window.google.accounts.id.initialize({ client_id: GID, callback: async (res) => { try { onDone(await post('/auth/google', { credential: res.credential })); } catch (e) { onError(e.message); } } });
      window.google.accounts.id.renderButton(ref.current, { theme: 'filled_black', size: 'large', shape: 'pill', width: 320, text: 'continue_with' });
    };
    if (window.google?.accounts) return init();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init;
    document.head.appendChild(s);
  }, []);
  if (!GID) return <p className="hint">Google login is off. Add VITE_GOOGLE_CLIENT_ID in client/.env to turn it on.</p>;
  return <div ref={ref} className="g" />;
}

export default function AuthModal({ onClose, onDone }) {
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const [devCode, setDevCode] = useState('');
  const clean = phone.replace(/[\s-]/g, '').replace(/^(\+?88)/, '');

  useEffect(() => { if (wait > 0) { const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); } }, [wait]);

  const sendCode = async (e) => {
    e?.preventDefault(); setErr('');
    if (!/^01[3-9]\d{8}$/.test(clean)) return setErr('Enter a valid mobile number, like 017XXXXXXXX.');
    setBusy(true);
    try { const r = await post('/auth/otp/request', { phone: clean }); setDevCode(r.devCode || ''); setStep('code'); setWait(60); setCode(''); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };
  const verify = async (e) => {
    e.preventDefault(); setErr('');
    if (code.length !== 6) return setErr('Enter the 6-digit code.');
    setBusy(true);
    try { onDone(await post('/auth/otp/verify', { phone: clean, code })); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  };

  return (
    <div className="modalBg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="dh"><h3>{step === 'phone' ? 'Log in or sign up' : 'Enter your code'}</h3><button type="button" onClick={onClose} aria-label="Close">✕</button></div>
        {step === 'phone' ? (
          <form onSubmit={sendCode} noValidate className="fm">
            <label>Mobile number
              <span className="ph"><i>+88</i><input inputMode="numeric" autoComplete="tel" placeholder="017XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} autoFocus /></span>
            </label>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
            <p className="or"><span>or</span></p>
            <GoogleBtn onDone={onDone} onError={setErr} />
          </form>
        ) : (
          <form onSubmit={verify} noValidate className="fm">
            <p className="hint">We sent a 6-digit code to 0{clean.slice(1)}.</p>
            {devCode && <p className="hint dev">Test mode: your code is <b>{devCode}</b></p>}
            <input className="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} autoFocus aria-label="6-digit code" />
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn" disabled={busy}>{busy ? 'Checking…' : 'Verify and continue'}</button>
            <p className="swap">
              <button type="button" onClick={() => { setStep('phone'); setErr(''); }}>Change number</button> ·{' '}
              <button type="button" disabled={wait > 0 || busy} onClick={sendCode}>{wait > 0 ? `Resend in ${wait}s` : 'Resend code'}</button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
