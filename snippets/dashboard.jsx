// Links into the reader's own TuxCMS dashboard. Every site has its own
// address, so the first link they click asks for it once; it is kept in this
// browser and every dashboard link on every page then opens on their site.

export const Dash = ({ to, children }) => {
  const [site, setSite] = useState('');
  const [asking, setAsking] = useState(false);
  const [draft, setDraft] = useState('');
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    const read = () => setSite(window.localStorage.getItem('tux-site') || '');
    read();
    window.addEventListener('tux-site', read);
    window.addEventListener('storage', read);
    return () => {
      window.removeEventListener('tux-site', read);
      window.removeEventListener('storage', read);
    };
  }, []);

  const save = (event) => {
    event.preventDefault();
    let value = draft.trim().replace(/\/+$/, '');
    if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
    let address;
    try {
      address = new URL(value);
    } catch {
      setWrong(true);
      return;
    }
    if (!address.hostname.includes('.') && address.hostname !== 'localhost') {
      setWrong(true);
      return;
    }
    const origin = address.origin;
    window.localStorage.setItem('tux-site', origin);
    window.dispatchEvent(new Event('tux-site'));
    setAsking(false);
    window.open(`${origin}/admin${to}`, '_blank', 'noopener');
  };

  return (
    <span className="tux-dash">
      <a
        className="dashlink"
        href={site ? `${site}/admin${to}` : `#open-${to.replace(/[^a-z]+/gi, '-')}`}
        target={site ? '_blank' : undefined}
        rel="noopener noreferrer"
        title={site ? `Opens ${site}/admin${to}` : 'Opens this screen in your dashboard'}
        onClick={(event) => {
          if (!site) {
            event.preventDefault();
            setAsking(true);
          }
        }}
      >
        {children}
        <svg className="dashlink__arrow" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6.65C9 6.65 15.94 6.11 16.92 7.08C17.89 8.06 17.35 15 17.35 15M16.5 7.5L6.5 17.5" /></svg>
      </a>
      {asking && (
        <form
          className="tux-ask"
          ref={(form) => {
            if (!form) return;
            form.style.left = '0px';
            const box = form.getBoundingClientRect();
            const over = box.right - (window.innerWidth - 16);
            if (over > 0) form.style.left = `${-Math.min(over, box.left - 16)}px`;
          }}
          onSubmit={save} onKeyDown={(event) => event.key === 'Escape' && setAsking(false)}>
          <label htmlFor={`tux-ask-${to}`}>Your site's address</label>
          <span className="tux-ask__row">
            <input
              id={`tux-ask-${to}`}
              type="text"
              inputMode="url"
              autoComplete="url"
              spellCheck={false}
              autoFocus
              placeholder="example.com"
              value={draft}
              aria-invalid={wrong}
              onChange={(event) => {
                setDraft(event.target.value);
                setWrong(false);
              }}
            />
            <button type="submit" className="tux-ask__go">Open</button>
            <button type="button" className="tux-ask__no" onClick={() => setAsking(false)}>Cancel</button>
          </span>
          <span className="tux-ask__say">{wrong ? 'Enter an address such as example.com.' : 'Kept in this browser, so every dashboard link here opens on your site.'}</span>
        </form>
      )}
    </span>
  );
};

export const SiteAddress = () => {
  const [site, setSite] = useState('');

  useEffect(() => {
    const read = () => setSite(window.localStorage.getItem('tux-site') || '');
    read();
    window.addEventListener('tux-site', read);
    return () => window.removeEventListener('tux-site', read);
  }, []);

  if (!site) return null;

  return (
    <p className="tux-site">
      Dashboard links open on <strong>{site}</strong>.{' '}
      <button
        type="button"
        onClick={() => {
          window.localStorage.removeItem('tux-site');
          window.dispatchEvent(new Event('tux-site'));
        }}
      >
        Use another site
      </button>
    </p>
  );
};
