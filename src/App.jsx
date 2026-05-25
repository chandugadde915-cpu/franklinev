import { useEffect, useMemo, useRef, useState } from 'react';
import ThreeBackground from './ThreeBackground.jsx';
import GlobalEco3D from './GlobalEco3D.jsx';

const navItems = [
  ['Models', '/#models'],
  ['Features', '/#features'],
  ['Specs', '/#specs'],
  ['Gallery', '/#gallery'],
  ['Blog', '/blog.html'],
  ['About', '/#about'],
  ['Support', '/#faq'],
];

function Header() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <nav className="nav">
        <a href="/#hero" className="nav-brand">FRANKLIN<span className="accent">EV</span></a>
        <div className="nav-right">
          <ul className="nav-menu nav-menu-right">
            {navItems.map(([label, href]) => (
              <li key={label}><a href={href}>{label}</a></li>
            ))}
          </ul>
          <a href="/#test-ride" className="nav-cta">Book Test Ride</a>
          <button className={`nav-burger ${open ? 'open' : ''}`} aria-label="Menu" onClick={() => setOpen(!open)}>
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
      <div className={`drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <ul>
          {navItems.map(([label, href]) => (
            <li key={label}><a href={href} onClick={() => setOpen(false)}>{label}</a></li>
          ))}
          <li><a href="/#test-ride" className="drawer-cta">Book Test Ride</a></li>
          <li><a href="tel:+918001234567" className="drawer-phone">Call 800-123-4567</a></li>
        </ul>
      </div>
    </>
  );
}

function Hero() {
  const heroVideoRef = useRef(null);
  const [videoLive, setVideoLive] = useState(false);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return undefined;

    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;

    const playVideo = () => {
      if (video.ended || (Number.isFinite(video.duration) && video.currentTime >= video.duration - 0.18)) {
        video.currentTime = 0.05;
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };
    const markLive = () => setVideoLive(true);
    const markWaiting = () => setVideoLive(false);
    const seamlessRestart = () => {
      if (video.ended) playVideo();
    };
    const resumeWhenVisible = () => {
      if (!document.hidden) playVideo();
    };

    playVideo();
    const watchdog = window.setInterval(() => {
      if (document.hidden) return;
      if (video.paused || video.readyState < 2) playVideo();
    }, 1600);

    video.addEventListener('canplay', playVideo);
    video.addEventListener('playing', markLive);
    video.addEventListener('waiting', markWaiting);
    video.addEventListener('stalled', markWaiting);
    video.addEventListener('timeupdate', seamlessRestart);
    video.addEventListener('ended', playVideo);
    document.addEventListener('visibilitychange', resumeWhenVisible);

    return () => {
      window.clearInterval(watchdog);
      video.removeEventListener('canplay', playVideo);
      video.removeEventListener('playing', markLive);
      video.removeEventListener('waiting', markWaiting);
      video.removeEventListener('stalled', markWaiting);
      video.removeEventListener('timeupdate', seamlessRestart);
      video.removeEventListener('ended', playVideo);
      document.removeEventListener('visibilitychange', resumeWhenVisible);
    };
  }, []);

  return (
    <section className={`hero ${videoLive ? 'video-live' : ''}`} id="hero" data-section="hero">
      <ThreeBackground />
      <div className="hero-stage">
        <video ref={heroVideoRef} className="hero-video" autoPlay muted loop playsInline preload="auto" poster="/assets/hero-powerplus.jpg" disablePictureInPicture>
          <source src="/frames/hero-intro.mp4" type="video/mp4" />
        </video>
        <div className="hero-eco-rings" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="hero-energy-road" aria-hidden="true" />
        <div className="hero-gradient" />
      </div>

      <div className="hero-callouts visible" id="heroCallouts">
        {[
          ['100', 'km', 'Per full charge'],
          ['3.5', 'hrs', 'Full charge time'],
          ['60', 'km/h', 'Top speed'],
          ['3', 'years', 'Warranty included'],
        ].map(([value, unit, label], index) => (
          <div className={`hc visible ${['hc-tl', 'hc-tr', 'hc-bl', 'hc-br'][index]}`} key={label}>
            <div className="hc-icon">{index === 1 ? '⚡' : index === 2 ? '◷' : index === 3 ? '◇' : '◎'}</div>
            <div className="hc-text">
              <div className="hc-value">{value} <span className="hc-unit">{unit}</span></div>
              <div className="hc-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="hero-content">
        <div className="hero-top">
          <div className="eyebrow">Introducing Power+</div>
          <h1 className="hero-title">
            <span className="line">Engineered</span>
            <span className="line">from the <em>inside out</em>.</span>
          </h1>
        </div>
        <div className="hero-bottom">
          <p className="hero-sub">The electric scooter rewriting how India moves.</p>
          <div className="hero-cta-row">
            <a href="#test-ride" className="btn-primary">Book a Free Test Ride <span>→</span></a>
            <a href="#specs" className="btn-ghost">View specs</a>
          </div>
          <div className="trust-row">
            <span className="trust-dot" />
            <span><strong>10,000+</strong> riders · ARAI certified · FAME-II eligible</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function useVisibleVideo(videoRef, { autoPlay = true } = {}) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && autoPlay) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
      } else {
        video.pause();
      }
    }, { threshold: 0.18 });

    observer.observe(video);
    return () => observer.disconnect();
  }, [autoPlay, videoRef]);
}

function Proof() {
  return (
    <section className="proof-section" id="proof" data-section="proof">
      <div className="section-inner">
        <div className="proof-header">
          <div className="eyebrow">Trusted by thousands</div>
          <h2 className="proof-headline">Over <em>10,000 riders</em> across Telangana chose Franklin.</h2>
        </div>
        <div className="proof-metrics">
          {[
            ['10,000+', 'Scooters on road'],
            ['4.8/5', 'Average owner rating'],
            ['99.2%', 'Would recommend'],
            ['30+', 'Dealers statewide'],
          ].map(([num, label]) => (
            <div className="pmetric" key={label}>
              <div className="pmetric-num">{num}</div>
              <div className="pmetric-label">{label}</div>
            </div>
          ))}
        </div>
        <div className="proof-badges">
          {['ARAI Certified', 'FAME-II Eligible', 'ISO 9001:2015', 'Make in India'].map((badge) => (
            <div className="pbadge" key={badge}>{badge}</div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BatteryMotor() {
  const batteryVideoRef = useRef(null);
  const motorVideoRef = useRef(null);
  useVisibleVideo(batteryVideoRef);
  useVisibleVideo(motorVideoRef);

  return (
    <>
      <section className="battery-section" id="battery" data-section="battery">
        <div className="battery-inner">
          <div className="battery-content">
            <div className="eyebrow">Power you trust</div>
            <h2 className="battery-title"><span className="line">Portable.</span><span className="line">Premium <em>Lithium-ion</em>.</span></h2>
            <p className="battery-sub">Lift it out, charge it anywhere. Built with automotive-grade cells for consistent range, day after day.</p>
            <div className="battery-stats">
              {[
                ['3.5 hrs', 'Full charge time'],
                ['1500+', 'Charge cycles'],
                ['3 yrs', 'Warranty'],
              ].map(([num, label]) => <div className="bstat" key={label}><div className="bstat-num">{num}</div><div className="bstat-label">{label}</div></div>)}
            </div>
          </div>
          <div className="battery-stage">
            <video ref={batteryVideoRef} className="battery-video" muted playsInline loop preload="metadata" poster="/assets/detail-battery.jpg">
              <source src="/frames/battery-charge.mp4" type="video/mp4" />
            </video>
            <img className="battery-image" src="/assets/detail-battery.jpg" alt="Franklin EV lithium-ion battery" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="motor-section motor-mobile" id="motor" data-section="motor">
        <div className="motor-sticky">
          <div className="motor-context">
            <div className="eyebrow">The heart of the machine</div>
            <h2 className="section-title">A BLDC hub motor, <em>uncompromised</em>.</h2>
          </div>
          <div className="motor-stage">
            <video ref={motorVideoRef} className="motor-video" muted playsInline loop preload="metadata" poster="/assets/detail-brakes.jpg">
              <source src="/frames/motor-explode-scrub.mp4" type="video/mp4" />
            </video>
          </div>
          <div className="motor-callouts">
            {['Precision-wound stator', '7 machined components', 'Drilled ventilated disc'].map((item) => (
              <div className="callout visible" key={item}><span className="dot" />{item}</div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function FeaturesGallery() {
  const features = [
    ['Combi Braking System', 'Front disc + rear drum with CBS for controlled, confidence-inspiring stops.'],
    ['IoT Connected', 'Real-time GPS, ride telemetry, battery health monitoring, all in the Franklin app.'],
    ['Removable Battery', 'Lift out the battery pack and charge anywhere.'],
    ['Anti-Theft GPS', 'Geo-fencing, live tracking, and motion alerts.'],
    ['Regenerative Braking', 'Recover energy on every slowdown in city traffic.'],
    ['7 inch TFT Display', 'Bluetooth-paired smart display with navigation and ride modes.'],
  ];
  const gallery = [
    ['/assets/detail-hero1.jpg', 'Signature silhouette', 'g-hero1'],
    ['/assets/detail-headlights.jpg', 'LED headlamp', 'g-headlights'],
    ['/assets/detail-seat.jpg', 'Dual-rider seat', 'g-seat'],
    ['/assets/detail-battery.jpg', 'Removable battery', 'g-battery'],
    ['/assets/detail-storage.jpg', 'Under-seat storage', 'g-storage'],
    ['/assets/detail-brakes.jpg', 'Disc brake', 'g-brakes'],
    ['/assets/detail-hero2.jpg', 'Every angle considered', 'g-hero2'],
  ];

  return (
    <>
      <section className="features-section" id="features" data-section="features">
        <div className="section-inner">
          <div className="eyebrow">Thoughtfully designed</div>
          <h2 className="section-title">Every detail, <em>engineered</em>.</h2>
          <div className="features-grid">
            {features.map(([title, copy]) => <div className="feature-card" key={title}><div className="feature-icon">✦</div><h3>{title}</h3><p>{copy}</p></div>)}
          </div>
        </div>
      </section>
      <section className="gallery-section" id="gallery" data-section="gallery">
        <div className="section-inner">
          <div className="eyebrow">Look closer</div>
          <h2 className="section-title">Built with <em>intention</em>.</h2>
          <div className="gallery-grid">
            {gallery.map(([src, label, cls]) => <div className={`gallery-item ${cls}`} key={label}><img src={src} alt={label} loading="lazy" /><div className="gallery-cap">{label}</div></div>)}
          </div>
        </div>
      </section>
    </>
  );
}

function SpecsIntelligence() {
  const [daily, setDaily] = useState(32);
  const [petrol, setPetrol] = useState(110);
  const [range, setRange] = useState(110);
  const monthlyKm = daily * 30;
  const evCost = Math.round(monthlyKm * 0.22);
  const savings = Math.max(0, Math.round((monthlyKm / 42) * petrol - evCost));

  return (
    <>
      <section className="specs-section" id="specs" data-section="specs">
        <div className="section-inner">
          <div className="eyebrow">By the numbers</div>
          <h2 className="section-title">Built for <em>real</em> range.</h2>
          <div className="specs-grid">
            {[
              ['60 km/h', 'Top speed', 'Effortless city cruising'],
              ['100 km', 'Single-charge range', 'Commute all week'],
              ['3.5 hr', 'Full charge time', 'Plug in overnight'],
              ['3 yr', 'Warranty', 'Peace of mind'],
            ].map(([num, label, desc]) => <div className="spec" key={label}><div className="spec-num">{num}</div><div className="spec-label">{label}</div><div className="spec-desc">{desc}</div></div>)}
          </div>
        </div>
      </section>

      <section className="intelligence-section" id="intelligence" data-section="intelligence">
        <div className="section-inner intelligence-inner">
          <div className="intelligence-copy">
            <div className="eyebrow">Ride intelligence</div>
            <h2 className="section-title">Know your <em>daily advantage</em>.</h2>
            <p className="about-body">Tune your commute and see your charge rhythm, monthly energy cost, and petrol savings.</p>
          </div>
          <div className="ride-lab" style={{ '--range-fill': `${Math.min(100, (range / 120) * 100)}%` }}>
            <div className="ride-orbit">
              <div className="orbit-ring orbit-ring-outer" />
              <div className="orbit-ring orbit-ring-inner" />
              <div className="orbit-core"><span>{range}</span><small>km range</small></div>
            </div>
            <div className="ride-controls">
              <label className="ride-control"><span>Daily ride</span><strong>{daily} km</strong><input type="range" min="8" max="90" value={daily} onChange={(e) => setDaily(Number(e.target.value))} /></label>
              <label className="ride-control"><span>Petrol price</span><strong>Rs. {petrol}/L</strong><input type="range" min="85" max="140" value={petrol} onChange={(e) => setPetrol(Number(e.target.value))} /></label>
              <div className="ride-modes">
                {[
                  ['Eco', 110],
                  ['City', 100],
                  ['Sport', 82],
                ].map(([label, value]) => <button type="button" className={`ride-mode ${range === value ? 'active' : ''}`} onClick={() => setRange(value)} key={label}>{label}</button>)}
              </div>
            </div>
            <div className="ride-results">
              <div><span>Charge every</span><strong>{Math.max(0.8, range / daily).toFixed(1)} days</strong></div>
              <div><span>Monthly EV cost</span><strong>Rs. {evCost.toLocaleString('en-IN')}</strong></div>
              <div><span>Monthly savings</span><strong>Rs. {savings.toLocaleString('en-IN')}</strong></div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ModelsBlogCta() {
  const models = [
    {
      id: 'power',
      name: 'Power+',
      tone: '#37d67a',
      image: '/assets/vehicle-power.png',
      badge: 'Forest graphite',
      desc: 'Urban dominance, long range, and the most premium Franklin road presence.',
      price: 'Rs. 1,29,999',
      specs: ['100 km range', '60 km/h top speed', '3.5 hr charge'],
    },
    {
      id: 'rose',
      name: 'NIX-DLX',
      tone: '#b9d87a',
      image: '/assets/vehicle-rose.png',
      badge: 'Meadow pearl',
      desc: 'Elegant, refined, and built for riders who want their scooter to feel different.',
      price: 'Rs. 1,14,999',
      specs: ['100 km range', 'IoT connected', 'Cruise control'],
    },
    {
      id: 'koro',
      name: 'KORO',
      tone: '#eaf5d8',
      image: '/assets/vehicle-koro.png',
      badge: 'Clean white',
      desc: 'Bold, nimble, and engineered for daily city movement without fuss.',
      price: 'Rs. 89,999',
      specs: ['BLDC hub motor', 'Anti-theft GPS', 'CBS braking'],
    },
  ];
  const [activeModel, setActiveModel] = useState(models[0]);

  return (
    <>
      <section className="blog-preview-section" id="blog-preview" data-section="blog-preview">
        <div className="section-inner blog-preview-inner">
          <div><div className="eyebrow">Franklin Journal</div><h2 className="section-title">The EV guide for <em>Hyderabad riders</em>.</h2><p className="about-body">A practical deep-dive on range, charging cost, cruise control, warranty, and how Franklin compares.</p></div>
          <article className="blog-feature-card"><div className="blog-feature-meta">EV Guide 2026 · 12 min read</div><h3>Why Franklin EV is the Best Electric Scooter in Hyderabad 2026</h3><p>Compare Franklin EV with Ola, Ather, TVS iQube, and Bajaj Chetak.</p><a href="/blog.html" className="btn-primary">Read Blog <span>→</span></a></article>
        </div>
      </section>

      <section className="models-section model-showcase-section" id="models" data-section="models" style={{ '--model-tone': activeModel.tone }}>
        <div className="models-sticky model-showcase">
          <div className="models-stage model-showcase-stage">
            <div className="model-glow" />
            {models.map((model, index) => (
              <div
                className={`model model-showcase-bike ${activeModel.id === model.id ? 'active' : ''}`}
                style={{ '--model-index': index }}
                key={model.id}
              >
                <img src={model.image} alt={`Franklin EV ${model.name}`} loading="lazy" />
              </div>
            ))}
            <div className="model-platform">
              <span />
            </div>
          </div>
          <div className="models-info model-showcase-info">
            <div className="eyebrow">Choose your ride</div>
            <div className="model-names">
              <div className="model-name active" key={activeModel.id}>
                <div className="model-badge">{activeModel.badge}</div>
                <h2>{activeModel.name.includes('+') ? <>Power<span className="accent">+</span></> : activeModel.name}</h2>
                <p>{activeModel.desc}</p>
                <div className="model-price">From <strong>{activeModel.price}</strong></div>
              </div>
            </div>
            <div className="model-spec-pills">
              {activeModel.specs.map((spec) => <span key={spec}>{spec}</span>)}
            </div>
            <div className="model-color-row" aria-label="Choose Franklin EV model color">
              {models.map((model) => (
                <button
                  type="button"
                  className={`model-color ${activeModel.id === model.id ? 'active' : ''}`}
                  style={{ '--swatch': model.tone }}
                  onClick={() => setActiveModel(model)}
                  aria-label={`Show ${model.name}`}
                  key={model.id}
                >
                  <span />
                  <strong>{model.name}</strong>
                </button>
              ))}
            </div>
            <a href="#test-ride" className="btn-primary">Test Ride This Model <span>→</span></a>
          </div>
        </div>
      </section>

      <section className="cta-section" id="cta" data-section="cta">
        <div className="cta-inner">
          <div className="cta-app"><div className="eyebrow">In your pocket</div><h2 className="section-title">The Franklin EV app, <em>redefined</em>.</h2><p className="cta-text">Track rides, monitor battery health, book service, and unlock your scooter.</p></div>
          <div className="cta-dealer" id="dealers"><div className="eyebrow">Find us near you</div><h2 className="section-title">30+ dealers across <em>Telangana</em>.</h2><button className="btn-primary">Find a Dealer <span>→</span></button></div>
        </div>
      </section>
    </>
  );
}

function TestRideFaqFooter() {
  const [sent, setSent] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSent(`Thanks ${form.get('name') || 'there'}. Your Franklin EV test ride request is ready.`);
    event.currentTarget.reset();
  };

  return (
    <>
      <section className="testride-section" id="test-ride" data-section="test-ride">
        <div className="section-inner testride-inner">
          <div className="testride-copy"><div className="eyebrow">Experience it yourself</div><h2 className="section-title">Book a <em>free</em> test ride.</h2><p className="about-body">Fifteen minutes with a Franklin EV will tell you more than any brochure.</p></div>
          <form className="testride-form" onSubmit={submit}>
            <div className="field"><label htmlFor="tr-name">Full name</label><input name="name" id="tr-name" type="text" required placeholder="Your name" /></div>
            <div className="field"><label htmlFor="tr-phone">Phone number</label><input name="phone" id="tr-phone" type="tel" required placeholder="+91 XXXXX XXXXX" /></div>
            <div className="field"><label htmlFor="tr-city">City</label><select id="tr-city" required><option value="">Select city</option><option>Hyderabad</option><option>Warangal</option><option>Other</option></select></div>
            <div className="field"><label htmlFor="tr-model">Preferred model</label><select id="tr-model" required><option value="">Select model</option><option>Power+</option><option>NIX-DLX</option><option>KORO</option></select></div>
            <button type="submit" className="btn-primary btn-full">Book Test Ride <span>→</span></button>
            <div className="form-status success">{sent}</div>
          </form>
        </div>
      </section>
      <section className="faq-section" id="faq" data-section="faq"><div className="section-inner faq-inner"><div className="eyebrow">Questions & answers</div><h2 className="section-title">You asked. <em>We answered</em>.</h2><div className="faq-list">{['How long does the battery take to charge?', 'What is the real-world range?', 'Do you offer financing?'].map((q) => <details className="faq-item" key={q}><summary>{q}<span className="faq-chev" /></summary><div className="faq-body">Your nearest Franklin EV dealer can confirm the latest model-specific answer and offers.</div></details>)}</div></div></section>
      <footer className="footer"><div className="footer-top"><div className="footer-brand"><a href="#hero" className="nav-brand">FRANKLIN<span className="accent">EV</span></a><p>Engineered from the inside out.<br />Hyderabad, India.</p></div><div className="footer-cols"><div><h4>Products</h4><ul><li><a href="#models">Power+</a></li><li><a href="#models">NIX-DLX</a></li><li><a href="#models">KORO</a></li></ul></div><div><h4>Company</h4><ul><li><a href="#about">About</a></li><li><a href="/blog.html">Blog</a></li></ul></div><div><h4>Support</h4><ul><li><a href="#dealers">Find a dealer</a></li><li><a href="#faq">FAQ</a></li></ul></div></div></div><div className="footer-bottom"><div>2026 Franklin EV Private Limited.</div></div></footer>
    </>
  );
}

function HomePage() {
  return (
    <>
      <GlobalEco3D />
      <Header />
      <Hero />
      <Proof />
      <BatteryMotor />
      <FeaturesGallery />
      <SpecsIntelligence />
      <ModelsBlogCta />
      <TestRideFaqFooter />
      <LeadBar />
    </>
  );
}

function BlogPage() {
  return (
    <>
      <GlobalEco3D />
      <Header />
      <main className="blog-page">
        <header className="blog-hero">
          <div className="blog-hero-media"><img src="/assets/hero-powerplus.jpg" alt="Franklin EV Power Plus" /></div>
          <div className="blog-hero-content"><div className="eyebrow">EV Guide 2026 · Hyderabad & Telangana</div><h1>India's <em>smartest</em> electric scooter just got even better.</h1><p>Range, charging cost, cruise control, warranty, models, and how Franklin EV compares.</p><div className="blog-meta">By Franklin EV Editorial Team · 12 min read</div></div>
        </header>
        <section className="blog-stat-strip"><div><strong>100 km</strong><span>Range</span></div><div><strong>Rs. 24.50</strong><span>Full charge cost</span></div><div><strong>3 yr</strong><span>Warranty</span></div><div><strong>#1</strong><span>Cruise control focus</span></div></section>
        <article className="blog-article">
          <section className="blog-section"><div className="eyebrow">The case for Franklin EV</div><h2>Why 2026 is the year to go electric.</h2><p>Franklin EV focuses on affordability, reliability, and useful smart features for everyday Hyderabad riders.</p><blockquote>Every kilometre should feel quieter, cleaner, and cheaper.</blockquote></section>
          <section className="blog-section"><div className="eyebrow">Competitive analysis</div><h2>Franklin EV vs the competition.</h2><div className="blog-table-wrap"><table className="blog-table"><tbody><tr><th>Feature</th><th>Franklin EV</th><th>Ola</th><th>Ather</th><th>TVS</th></tr><tr><td>Range</td><td>~100 km</td><td>~101 km</td><td>~85 km</td><td>~75 km</td></tr><tr><td>Cruise control</td><td>Included</td><td>No</td><td>No</td><td>No</td></tr><tr><td>Warranty</td><td>3 yr</td><td>3 yr</td><td>3 yr</td><td>3 yr</td></tr></tbody></table></div></section>
          <section className="blog-section blog-cta-panel"><div><div className="eyebrow">Experience it yourself</div><h2>Book a free test ride.</h2><p>Compare the ride feel, acceleration, braking, and connected app in person.</p></div><a href="/#test-ride" className="btn-primary">Book Test Ride <span>→</span></a></section>
        </article>
      </main>
      <LeadBar />
    </>
  );
}

function LeadBar() {
  return (
    <div className="lead-bar" aria-label="Quick contact">
      <a href="tel:+918001234567" className="lead-bar-link lead-call">Call</a>
      <a href="https://wa.me/918001234567?text=Hi%20Franklin%20EV%2C%20I%20want%20to%20book%20a%20test%20ride." className="lead-bar-link lead-whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href="/#test-ride" className="lead-bar-link lead-book">Book Ride</a>
    </div>
  );
}

export default function App() {
  const isBlog = useMemo(() => window.location.pathname.toLowerCase().includes('blog'), []);
  return isBlog ? <BlogPage /> : <HomePage />;
}
