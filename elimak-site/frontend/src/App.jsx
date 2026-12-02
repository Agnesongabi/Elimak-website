import { useCallback, useEffect, useState } from "react";
import { FALLBACK, getPoem, getPoems, getProfile, getServices, getWorks, mediaUrl, sendContact } from "./api";
import Icon from "./icons.jsx";

const SOCIAL_ORDER = ["youtube", "instagram", "facebook", "linkedin"];
const QUOTE_IMAGES = Array.from({ length: 17 }, (_, index) => `/images/quotes/quote-${String(index + 1).padStart(2, "0")}.png`);
const FEATURED_QUOTE = "/images/quotes/quote-06.png";
const FEATURED_POETS = [
  { title: "Poetry reel 01", url: "https://www.instagram.com/reel/C61229rtiKT/?exln=b3A4ZHk1NHM3Y28y", image: "/images/quotes/quote-01.png" },
  { title: "Poetry reel 02", url: "https://www.instagram.com/reel/C19WKCKN3to/?exln=MTdxdHIzbmNodXAwNQ==", image: "/images/quotes/quote-02.png" },
  { title: "Poetry post 01", url: "https://www.instagram.com/p/CFZMGNandaG/?xtok=MWxxMWFnZjN4ZWEwZA==", image: "/images/quotes/quote-03.png" },
  { title: "Poetry post 02", url: "https://www.instagram.com/p/CEftwUTHVCp/?vrfl=MXZvM2p0cGNtdmN3cA==", image: "/images/quotes/quote-04.png" },
];

function Nav({ profile }) {
  const [open, setOpen] = useState(false);
  const links = [
    ["about", "About"],
    ["services", "Services"],
    ["works", "Work"],
    ["quotes", "Quotes"],
    ["poems", "Poems"],
    ["contact", "Contact"],
  ];
  return (
    <header className="nav">
      <a className="brand" href="#top" aria-label="Elimak home">
        <img className="brand-logo" src="/images/elimak-logo.png" alt="Elimak logo" />
      </a>
      <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
        <span /><span />
      </button>
      <nav className={open ? "open" : ""}>
        {links.map(([id, label]) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <a className="btn btn-small" href="#contact" onClick={() => setOpen(false)}>
          Book a voice
        </a>
      </nav>
    </header>
  );
}

function Hero({ profile }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="eyebrow">Voiceover artist · Spoken word poet · MC</p>
        <h1>
          Do you need a <em>voice</em> that brings your brand to life?
        </h1>
        <p className="lead">{profile.tagline} Commercials, narrations, explainer videos, audiobooks and announcements, delivered with warmth, rhythm and clarity.</p>
        <div className="hero-actions">
          <a className="btn" href="#contact">
            Get a quote <Icon name="arrow" size={18} />
          </a>
          <a className="btn btn-ghost" href="#works">
            Hear the work
          </a>
        </div>
        <p className="handle">@{profile.handle}</p>
      </div>
      <div className="hero-art">
        <div className="portrait portrait-mic" aria-label="Elimak with microphone">
          <img src="/images/elimak-mic.png" alt="Elimak holding a microphone" />
        </div>
        <div className="wave" aria-hidden="true">
          {Array.from({ length: 28 }).map((_, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.07}s` }} />
          ))}
        </div>
      </div>
    </section>
  );
}

function About({ profile }) {
  return (
    <section className="section about" id="about">
      <div className="section-head">
        <p className="eyebrow">About</p>
        <h2>
          {profile.name}{profile.stage_name && <>, <em>{profile.stage_name}</em></>}
        </h2>
      </div>
      <div className="about-grid">
        <p className="about-bio">{profile.bio}</p>
        {profile.channel && (
          <a className="channel" href={profile.channel.url} target="_blank" rel="noreferrer">
            <span className="channel-name">
              <Icon name="youtube" /> {profile.channel.name}
            </span>
            <span className="channel-tag">{profile.channel.tagline}</span>
            <span className="stats">
              <span><b>{profile.channel.videos}</b> videos</span>
              <span><b>{profile.channel.subscribers}</b> subscribers</span>
              <span>Since <b>{profile.channel.since}</b></span>
            </span>
          </a>
        )}
        <ul className="facts">
          <li>
            <strong>Based in</strong> Kenya
          </li>
          <li>
            <strong>Brand</strong> {profile.brand}
          </li>
          <li>
            <strong>Crafts</strong> Poetry, voiceovers, faith &amp; motivational content
          </li>
        </ul>
      </div>
    </section>
  );
}

function Services({ services }) {
  return (
    <section className="section" id="services">
      <div className="section-head">
        <p className="eyebrow">What I can do</p>
        <h2>
          Services for <em>every story</em>
        </h2>
      </div>
      <div className="cards">
        {services.map((s) => (
          <article className="card" key={s.id}>
            <span className="card-icon">
              <Icon name={s.icon} />
            </span>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function VideoPlayer({ id, title }) {
  const [playing, setPlaying] = useState(false);
  if (playing) {
    return (
      <div className="video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <button className="video video-poster" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
      <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" />
      <span className="play">
        <Icon name="play" size={28} />
      </span>
    </button>
  );
}

function Works({ works, channelUrl }) {
  const [filter, setFilter] = useState("all");
  // One chip per category that actually has work in it, in the order they first appear.
  const kinds = [];
  works.forEach((w) => {
    const found = kinds.find((k) => k.kind === w.kind);
    if (found) found.count += 1;
    else kinds.push({ kind: w.kind, label: w.kind_label, count: 1 });
  });
  const active = kinds.some((k) => k.kind === filter) ? filter : "all";
  const shown = active === "all" ? works : works.filter((w) => w.kind === active);

  return (
    <section className="section works" id="works">
      <div className="section-head">
        <p className="eyebrow">Selected work</p>
        <h2>
          Words you can <em>listen to</em>
        </h2>
      </div>
      {works.length === 0 ? (
        <p className="muted">New work is on the way. Follow on YouTube and Instagram in the meantime.</p>
      ) : (
        <>
        {kinds.length > 1 && (
          <div className="filters" role="tablist" aria-label="Filter work by category">
            {[{ kind: "all", label: "All", count: works.length }, ...kinds].map((k) => (
              <button
                key={k.kind}
                role="tab"
                aria-selected={active === k.kind}
                className={`chip ${active === k.kind ? "on" : ""}`}
                onClick={() => setFilter(k.kind)}
              >
                {k.label} <span>{k.count}</span>
              </button>
            ))}
          </div>
        )}
        <div className="work-list">
          {shown.map((w) => (
            <article className={`work ${w.featured ? "featured" : ""}`} key={w.id}>
              {w.youtube_id ? (
                <VideoPlayer id={w.youtube_id} title={w.title} />
              ) : (
                w.thumbnail && <img className="work-thumb" src={mediaUrl(w.thumbnail)} alt="" loading="lazy" />
              )}
              <div className="work-body">
                <span className="tag">{w.kind_label}</span>
                <h3>{w.title}</h3>
                {w.description && <p>{w.description}</p>}
                {w.url && (
                  <a className="link" href={w.url} target="_blank" rel="noreferrer">
                    {w.youtube_id ? "Open on YouTube" : "Watch / listen"} <Icon name="external" size={16} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
        </>
      )}
      {channelUrl && (
        <p className="more">
          <a className="btn btn-ghost" href={channelUrl} target="_blank" rel="noreferrer">
            <Icon name="youtube" size={18} /> See all videos on YouTube
          </a>
        </p>
      )}
    </section>
  );
}

function PoemReader({ slug, onClose }) {
  const [poem, setPoem] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    getPoem(slug).then((p) => alive && (p ? setPoem(p) : setFailed(true)));
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      alive = false;
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [slug, onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <article className="modal" role="dialog" aria-modal="true" aria-label={poem?.title || "Poem"} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close poem">
          ×
        </button>
        {failed && <p className="muted">Sorry, this poem could not be loaded.</p>}
        {!poem && !failed && <p className="muted">Loading...</p>}
        {poem && (
          <>
            <h3>{poem.title}</h3>
            {poem.published_on && (
              <p className="poem-date">
                {new Date(poem.published_on).toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" })}
              </p>
            )}
            <div className="poem-body">{poem.body}</div>
          </>
        )}
      </article>
    </div>
  );
}

function QuotesSection() {
  return (
    <section className="section" id="quotes">
      <div className="section-head">
        <p className="eyebrow">Quotes</p>
        <h2>
          Words that <em>stay with you</em>
        </h2>
      </div>

      <div className="featured-quote-wrap">
        <img className="featured-quote" src={FEATURED_QUOTE} alt="Featured Elimak quote poster" />
      </div>

      <div className="quote-gallery" aria-label="Poetry quote gallery">
        {QUOTE_IMAGES.filter((src) => src !== FEATURED_QUOTE).map((src, index) => (
          <img key={src} className="quote-gallery-item" src={src} alt={`Elimak quote ${index + 1}`} loading="lazy" />
        ))}
      </div>
    </section>
  );
}

function Poems({ poems }) {
  const [openSlug, setOpenSlug] = useState(null);
  const close = useCallback(() => setOpenSlug(null), []);
  const poemCards = [...FEATURED_POETS.map((poet) => ({
    id: poet.url,
    title: poet.title,
    excerpt: "Featured spoken word reel from Instagram.",
    url: poet.url,
    image: poet.image,
    external: true,
  })), ...poems.map((p) => ({ ...p, external: false }))];

  return (
    <section className="section" id="poems">
      <div className="section-head">
        <p className="eyebrow">The writing</p>
        <h2>
          Poems &amp; <em>spoken word</em>
        </h2>
      </div>

      {poemCards.length === 0 ? (
        <p className="muted">Poems are coming soon.</p>
      ) : (
        <div className="cards">
          {poemCards.map((p) => (
            p.external ? (
              <a key={p.id} className="card poem-card poem-card-external" href={p.url} target="_blank" rel="noreferrer">
                <img src={p.image} alt={p.title} loading="lazy" />
                <div className="poem-card-body">
                  <h3>{p.title}</h3>
                  {p.excerpt && <p>{p.excerpt}</p>}
                  <span className="link">
                    Watch reel <Icon name="external" size={16} />
                  </span>
                </div>
              </a>
            ) : (
              <button className="card poem-card" key={p.id} onClick={() => setOpenSlug(p.slug)}>
                <h3>{p.title}</h3>
                {p.excerpt && <p>{p.excerpt}</p>}
                <span className="link">
                  Read poem <Icon name="arrow" size={16} />
                </span>
              </button>
            )
          ))}
        </div>
      )}
      {openSlug && <PoemReader slug={openSlug} onClose={close} />}
    </section>
  );
}

function Contact({ profile, services }) {
  const empty = { name: "", email: "", phone: "", service: "", message: "" };
  const [form, setForm] = useState(empty);
  const [state, setState] = useState({ status: "idle", text: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setState({ status: "sending", text: "" });
    try {
      const res = await sendContact(form);
      setState({ status: "ok", text: res.detail });
      setForm(empty);
    } catch (err) {
      setState({ status: "error", text: err.message });
    }
  }

  const wa = `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent("Hi Elimak, I would like to book a voiceover.")}`;

  return (
    <section className="section contact" id="contact">
      <div className="section-head">
        <p className="eyebrow">Contact</p>
        <h2>
          Let&apos;s make something <em>people remember</em>
        </h2>
      </div>
      <div className="contact-grid">
        <div className="contact-info">
          <a className="contact-line" href={wa} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" /> WhatsApp {profile.phone}
          </a>
          <a className="contact-line" href={`tel:${profile.phone}`}>
            <Icon name="phone" /> Call {profile.phone}
          </a>
          <div className="socials">
            {SOCIAL_ORDER.filter((k) => profile.socials?.[k]).map((k) => (
              <a key={k} href={profile.socials[k]} target="_blank" rel="noreferrer" aria-label={k} title={k}>
                <Icon name={k} />
              </a>
            ))}
          </div>
        </div>
        <form className="form" onSubmit={submit}>
          <label>
            Your name
            <input required value={form.name} onChange={set("name")} maxLength={120} />
          </label>
          <div className="row">
            <label>
              Email
              <input type="email" value={form.email} onChange={set("email")} />
            </label>
            <label>
              Phone / WhatsApp
              <input value={form.phone} onChange={set("phone")} maxLength={30} />
            </label>
          </div>
          <label>
            What do you need?
            <select value={form.service} onChange={set("service")}>
              <option value="">Choose a service</option>
              {services.map((s) => (
                <option key={s.id} value={s.title}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tell me about your project
            <textarea required rows={5} value={form.message} onChange={set("message")} />
          </label>
          <button className="btn" disabled={state.status === "sending"}>
            {state.status === "sending" ? "Sending..." : "Send message"}
          </button>
          {state.text && (
            <p className={`notice ${state.status}`} role="status">
              {state.text}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}

function Footer({ profile }) {
  return (
    <footer className="footer">
      <p>
        © {new Date().getFullYear()} {profile.name} · {profile.brand}
      </p>
      <p className="muted">{profile.tagline}</p>
    </footer>
  );
}

export default function App() {
  const [profile, setProfile] = useState(FALLBACK.profile);
  const [services, setServices] = useState(FALLBACK.services);
  const [works, setWorks] = useState(FALLBACK.works);
  const [poems, setPoems] = useState([]);

  useEffect(() => {
    getProfile().then(setProfile);
    getServices().then(setServices);
    getWorks().then(setWorks);
    getPoems().then(setPoems);
  }, []);

  return (
    <>
      <Nav profile={profile} />
      <main>
        <Hero profile={profile} />
        <About profile={profile} />
        <Services services={services} />
        <Works works={works} channelUrl={profile.channel?.url} />
        <QuotesSection />
        <Poems poems={poems} />
        <Contact profile={profile} services={services} />
      </main>
      <Footer profile={profile} />
    </>
  );
}
