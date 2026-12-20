import config from "@/config/wedding.config";
import MotionProvider from "@/components/MotionProvider";
import ShareButton from "@/components/ShareButton";
import Lightbox from "@/components/Lightbox";

// Theme overrides from config.theme are applied as inline CSS custom properties
// on <body>, so partial overrides won't break the baseline palette.
function themeStyle(): React.CSSProperties {
  const map: Record<string, string> = {
    maroon: "--maroon", deep: "--deep", sindoor: "--sindoor", holud: "--holud",
    gold: "--gold", goldLt: "--gold-lt", ivory: "--ivory", ink: "--ink",
    inkSoft: "--ink-soft", paan: "--paan",
  };
  const s: React.CSSProperties & Record<string, string> = {};
  for (const [k, v] of Object.entries(config.theme)) {
    if (v && map[k]) (s as any)[map[k]] = v;
  }
  return s;
}

const mapsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  config.venue.mapsDestination
)}`;

// Build an RFC-5545 ICS blob (venue + date/time from config) and expose
// as a data: URL so a tap downloads it and the guest's calendar app opens.
function icsDataUrl(): string {
  const start = new Date(config.weddingDateISO);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000); // 3-hour event
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Card//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:wedding-${start.getTime()}@shadhan-priyanka`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${config.calendar.title}`,
    `DESCRIPTION:${config.calendar.description}`,
    `LOCATION:${config.venue.name}, ${config.venue.address.join(" ")}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${config.calendar.title} — কাল!`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

export default function Page() {
  return (
    <div style={themeStyle()}>
      <MotionProvider />

      {/* Shared SVG defs */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable={false}>
        <defs>
          <clipPath id="paanClip" clipPathUnits="objectBoundingBox">
            <path d="M0.5,0.1 C0.38,-0.02 0.02,0 0.02,0.36 C0.02,0.62 0.3,0.82 0.5,1 C0.7,0.82 0.98,0.62 0.98,0.36 C0.98,0 0.62,-0.02 0.5,0.1 Z" />
          </clipPath>
          <linearGradient id="brass" x1="0" x2="1">
            <stop offset="0" stopColor="#9a6216" />
            <stop offset=".45" stopColor="#f3c95e" />
            <stop offset="1" stopColor="#8a5612" />
          </linearGradient>
          <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#e2541b" />
            <stop offset=".55" stopColor="#ffb21f" />
            <stop offset="1" stopColor="#fff2a8" />
          </linearGradient>
          <symbol id="kalka" viewBox="0 0 80 80">
            <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M6 6 H46 M6 6 V46" />
              <path d="M14 14 C 32 10, 46 24, 40 38 C 36 48, 22 48, 21 40 C 20 33, 29 31, 31 37" />
            </g>
            <g fill="currentColor">
              <circle cx={54} cy={6} r={2.4} />
              <circle cx={62} cy={6} r={1.8} />
              <circle cx={69} cy={6} r={1.2} />
              <circle cx={6} cy={54} r={2.4} />
              <circle cx={6} cy={62} r={1.8} />
              <circle cx={6} cy={69} r={1.2} />
              <circle cx={14} cy={14} r={3} />
            </g>
          </symbol>
        </defs>
      </svg>

      <div className="progress" aria-hidden />

      {config.music.enabled && (
        <>
          <audio id="music" src={config.music.src} preload="auto" loop playsInline />
          <button
            className="music-btn"
            id="musicBtn"
            type="button"
            aria-pressed="true"
            aria-label={config.labels.musicOnAria}
            hidden
          >
            <span className="bars" aria-hidden><i /><i /><i /><i /></span>
          </button>
        </>
      )}

      {config.share.enabled && <ShareButton message={config.share.message} />}

      {/* Lightbox binds a global document-click listener for any img that
          carries data-lightbox. Portrait images below opt in. */}
      <Lightbox />

      {/* 1 · Envelope */}
      <div
        className="env-screen"
        id="envelope"
        role="dialog"
        aria-modal="true"
        aria-label={`${config.coupleNamesScript}র বিয়ের নিমন্ত্রণ খাম`}
      >
        <div className="env-bg" aria-hidden />
        {/* Marigold toran above the envelope — ties this screen visually
            to the hero that unfolds after the tap. */}
        <div className="toran env-toran" aria-hidden><div className="strands" /><div className="leaves" /></div>
        {/* Gentle petal drift around the envelope */}
        <canvas className="petals env-petals" data-count={18} aria-hidden />
        <p className="env-top">{config.labels.envTop}</p>
        <button className="env" id="openEnv" type="button" aria-label={config.labels.openEnvAria}>
          <span className="env-back" />
          <span className="env-letter">
            <span className="env-letter-in">
              {config.titleArtwork && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={config.titleArtwork} alt="" />
              )}
            </span>
          </span>
          <span className="env-front" />
          <svg className="env-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polyline
              points="0,0 50,56 100,0"
              fill="none"
              stroke="#f3d58f"
              strokeWidth={1}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span className="env-flap" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="env-paan" src="/assets/paan.webp" alt="" />
          <span className="env-seal">
            <span className="g">{config.coupleNames.groom.charAt(0)}</span>
            <i>❤</i>
            <span className="g">{config.coupleNames.bride.charAt(0)}</span>
          </span>
        </button>
        <p className="env-to g">
          {config.coupleNames.groom} <b>ও</b> {config.coupleNames.bride}
        </p>
        <p className="env-hint">
          <i />
          {config.labels.envHint}
        </p>
        {/* Live countdown teaser — motion.ts tick() writes the days count */}
        <p className="env-countdown" aria-live="polite">
          আর <b id="envCountdownDays">০</b> দিন বাকি
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="env-prop l" src="/assets/kalash.webp" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="env-prop r" src="/assets/kula.webp" alt="" />
      </div>

      <main>
        {/* 2 · Hero */}
        <section className="hero paper" id="top">
          <div className="toran" aria-hidden><div className="strands" /><div className="leaves" /></div>
          <canvas className="petals" data-count={config.motion.petalsHero} aria-hidden />
          {/* Decorative butterflies — wing-flap is baked into the WebP;
              GSAP drives the flight path (erratic meander + bank + bob). */}
          <div className="butterfly-wrap b1" aria-hidden>
            <span className="butterfly-bob">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/butterfly-1.webp" alt="" />
            </span>
          </div>
          <div className="butterfly-wrap b2" aria-hidden>
            <span className="butterfly-bob">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/butterfly-2.webp" alt="" />
            </span>
          </div>
          <div className="butterfly-wrap b3" aria-hidden>
            <span className="butterfly-bob">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/butterfly-3.webp" alt="" />
            </span>
          </div>
          <div className="frame" aria-hidden>
            <svg className="corner tl"><use href="#kalka" /></svg>
            <svg className="corner tr"><use href="#kalka" /></svg>
            <svg className="corner bl"><use href="#kalka" /></svg>
            <svg className="corner br"><use href="#kalka" /></svg>
          </div>
          <div className="hero-inner">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mantra-icon" src="/assets/mantra-top.webp" alt="" aria-hidden />
            <p className="mantra">{config.mantra}</p>
            {config.sanskritCouplet && (
              <p className="hero-couplet">{config.sanskritCouplet}</p>
            )}
            {config.titleArtwork && (
              <h1 className="title-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={config.titleArtwork} alt="" width={1327} height={827} />
              </h1>
            )}
            <p className="hero-names g">
              <span>{config.coupleNames.groom}</span>
              <i>ও</i>
              <span>{config.coupleNames.bride}</span>
            </p>
            <p className="hero-sub">{config.heroSubtitle}</p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-prop kalash" src="/assets/kalash.webp" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="hero-prop kula" src="/assets/kula.webp" alt="" />
          <a className="scroll-cue" href="#families">
            <span>{config.labels.scrollCue}</span><i />
          </a>
        </section>

        {/* 3 · Families */}
        <section className="families maroon scallop" id="families">
          <div className="wrap">
            <p className="eyebrow">{config.labels.familiesEyebrow}</p>
            <h2 className="sec-title">{config.labels.familiesTitle}</h2>
            {config.labels.familiesIntro && (
              <p className="families-intro">{config.labels.familiesIntro}</p>
            )}
            <div className="fam-grid">
              <article className="fam-card groom">
                <div className="portrait">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={config.groom.portrait} alt={config.groom.portraitAlt} data-lightbox="groom" />
                  <span className="shutter l" aria-hidden />
                  <span className="shutter r" aria-hidden />
                </div>
                <p className="fam-role">{config.labels.roleGroom}</p>
                <h3>{config.groom.name}</h3>
                <dl>
                  <div><dt>{config.labels.father}</dt><dd>{config.groom.father}</dd></div>
                  <div><dt>{config.labels.mother}</dt><dd>{config.groom.mother}</dd></div>
                  <div><dt>{config.labels.address}</dt><dd>{config.groom.address}</dd></div>
                </dl>
              </article>
              <div className="knot" aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/gatchhora.webp" alt="" />
                <span className="knot-label">{config.labels.knotLabel}</span>
              </div>
              <article className="fam-card bride">
                <div className="portrait">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={config.bride.portrait} alt={config.bride.portraitAlt} data-lightbox="bride" />
                  <span className="shutter l" aria-hidden />
                  <span className="shutter r" aria-hidden />
                </div>
                <p className="fam-role">{config.labels.roleBride}</p>
                <h3>{config.bride.name}</h3>
                <dl>
                  <div><dt>{config.labels.father}</dt><dd>{config.bride.father}</dd></div>
                  <div><dt>{config.labels.mother}</dt><dd>{config.bride.mother}</dd></div>
                  <div><dt>{config.labels.address}</dt><dd>{config.bride.address}</dd></div>
                </dl>
              </article>
            </div>
          </div>
        </section>

        {/* 4 · Date scratch card */}
        <section className="date scallop" id="date">
          {/* Previously a canvas painted procedurally; now a static image
              that keeps the CSS .alpona-bg spin animation. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="alpona-bg" src="/assets/alpona.webp" alt="" aria-hidden />
          <div className="wrap date-inner">
            <p className="eyebrow">{config.labels.dateEyebrow}</p>
            <h2 className="sec-title">{config.labels.dateTitle}</h2>
            <p className="sec-sub">{config.labels.dateSub}</p>
            <div className="scratch-wrap">
              <svg className="scratch-stem" viewBox="0 0 40 44" aria-hidden>
                <path d="M20 44 C 20 30, 22 14, 34 2" fill="none" stroke="#1d5a2c" strokeWidth={5} strokeLinecap="round" />
              </svg>
              <div className="scratch" id="scratch">
                <div className="scratch-under" id="dateText">
                  <span className="d-day g">{config.dateDisplay.day}</span>
                  <span className="d-month">{config.dateDisplay.monthYear}</span>
                  {config.dateDisplay.bengaliDate && (
                    <span className="d-bengali">
                      {config.dateDisplay.bengaliDate.replace(/ বঙ্গাব্দ$/, "")}
                    </span>
                  )}
                  <span className="d-week g">{config.dateDisplay.weekday}</span>
                  <span className="d-lagna">{config.dateDisplay.auspicious}</span>
                </div>
                <canvas
                  className="scratch-cover"
                  aria-label="Scratch the paan leaf to see the date"
                  role="img"
                />
              </div>
            </div>
            <button className="reveal-btn" id="revealBtn" type="button">
              {config.labels.revealBtnPre}<u>{config.labels.revealBtnLink}</u>
            </button>
            <div className="countdown hidden-cd" id="countdown" aria-label="বিয়ের বাকি সময়">
              {config.labels.countdownUnits.map((u, i) => (
                <div className="cd" key={u}>
                  <b data-u={i}>০০</b>
                  <span>{u}</span>
                </div>
              ))}
            </div>
            {config.postWedding.enabled && (
              <p id="postWedding" className="post-wedding" hidden>
                {config.postWedding.message}
              </p>
            )}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="date-prop l" src="/assets/bride-paan.webp" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="date-prop r" src="/assets/topor-set.webp" alt="" />
        </section>

        {/* 6 · Schedule */}
        <section className="schedule maroon scallop" id="schedule">
          <div className="sched-pin">
            <div className="wrap sched-head">
              <p className="eyebrow">{config.labels.scheduleEyebrow}</p>
              <h2 className="sec-title">{config.labels.scheduleTitle}</h2>
            </div>
            <div className="sched-viewport">
              <div className="track">
                <div className="thread"><i /></div>
                {config.schedule.map((ev) => (
                  <article key={ev.n} className={"ev-card" + (ev.main ? " main" : "")}>
                    <span className="ev-num g">{ev.n}</span>
                    <div className="ev-icon">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={ev.image} alt={ev.title} />
                      {ev.decoration === "notes" && (
                        <span className="notes" aria-hidden><i>♪</i><i>♫</i><i>♪</i></span>
                      )}
                      {ev.decoration === "twinkle" && (
                        <span className="twinkle" aria-hidden><i /><i /><i /><i /></span>
                      )}
                    </div>
                    <h3 className="g">{ev.title}</h3>
                    <p className="ev-when">
                      <b>{ev.date}</b>
                      {ev.bengaliDate && <small className="ev-bengali">{ev.bengaliDate}</small>}
                      <span>{ev.time}</span>
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5 · Letter */}
        <section className="letter paper scallop" id="letter">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="wc deco-l" src="/assets/kalash-jasmine.webp" alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="wc deco-r" src="/assets/banana-jasmine.webp" alt="" />
          <div className="wrap letter-grid">
            <div className="photo-fan">
              <figure className="polaroid p1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={config.letter.photoSelfie} alt={config.letter.photoSelfieAlt} />
                <figcaption>{config.labels.polaroid1}</figcaption>
              </figure>
              <figure className="polaroid p2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={config.letter.photoSindoor} alt={config.letter.photoSindoorAlt} />
                <figcaption>{config.labels.polaroid2}</figcaption>
              </figure>
            </div>
            <div className="letter-text">
              {config.labels.letterEyebrow && (
                <p className="eyebrow">{config.labels.letterEyebrow}</p>
              )}
              {config.labels.letterTitle && (
                <h2 className="sec-title">{config.labels.letterTitle}</h2>
              )}
              {config.letter.paragraphs.map((p, i) => (
                <p className="body split" key={i}>{p}</p>
              ))}
              <p className="invite-ribbon g">{config.labels.letterRibbon}</p>
            </div>
          </div>
        </section>

        {/* 7b · Reception callout (বিবাহোত্তর প্রীতিভোজে) */}
        {config.reception.enabled && (
          <section className="reception maroon scallop" id="reception">
            <div className="wrap reception-inner">
              <p className="eyebrow">{config.reception.eyebrow}</p>
              <h2 className="sec-title">{config.reception.title}</h2>

              {config.reception.image && (
                <div className="reception-arch-wrap">
                  <div className="reception-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={config.reception.image} alt="" />
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="reception-prop l" src="/assets/kalash.webp" alt="" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="reception-prop r" src="/assets/kula.webp" alt="" />
                </div>
              )}

              <p className="reception-body">{config.reception.body}</p>

              {config.reception.signedBy && (
                <p className="reception-signed g">{config.reception.signedBy}</p>
              )}

              <div className="reception-meta">
                <p className="reception-when">
                  <b>{config.reception.date}</b>
                  {config.reception.bengaliDate && (
                    <small>{config.reception.bengaliDate}</small>
                  )}
                </p>
                <p className="reception-where">
                  <b>{config.reception.venueName}</b>
                  <span>
                    {config.reception.venueAddress.map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < config.reception.venueAddress.length - 1 && <br />}
                      </span>
                    ))}
                  </span>
                </p>
              </div>
            </div>
          </section>
        )}

        {/* 7 · Venues — two cards side-by-side (biye + reception) */}
        <section className="venue paper scallop" id="venue">
          <div className="wrap">
            <h2 className="sec-title">{config.labels.venueTitle}</h2>
            <div className="venue-grid venue-grid-dual">
              {config.biyeVenue && (
                <div className="venue-info">
                  <p className="venue-sub">{config.biyeVenue.subtitle}</p>
                  <h3 className="venue-name">{config.biyeVenue.name}</h3>
                  <p className="venue-addr">
                    {config.biyeVenue.address.map((line, i) => (
                      <span key={i}>
                        {line}
                        {i < config.biyeVenue!.address.length - 1 && <br />}
                      </span>
                    ))}
                  </p>
                  <div className="venue-actions">
                    <a
                      className="btn solid"
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(config.biyeVenue.mapsDestination)}`}
                      target="_blank" rel="noopener"
                    >
                      {config.labels.mapDirCta}
                    </a>
                  </div>
                </div>
              )}
              {/* Reception venue — groom's house */}
              <div className="venue-info">
                {config.venue.subtitle && (
                  <p className="venue-sub">{config.venue.subtitle}</p>
                )}
                <h3 className="venue-name">{config.venue.name}</h3>
                {/* Reception date + time pulled from config.reception —
                    Gregorian only (Bengali-calendar version lives in the
                    date scratch card + reception section). */}
                {config.reception.enabled && (
                  <p className="venue-date">
                    <b>{config.reception.date}</b>
                  </p>
                )}
                <p className="venue-addr">
                  {config.venue.address.map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < config.venue.address.length - 1 && <br />}
                    </span>
                  ))}
                </p>
                <div className="venue-actions">
                  <a className="btn solid" href={mapsHref} target="_blank" rel="noopener">
                    {config.labels.mapDirCta}
                  </a>
                  <a className="btn" href={`tel:${config.venue.phone}`}>
                    {config.labels.phoneCta}
                  </a>
                </div>
              </div>

              {/* Flip map as a THIRD grid item, spanning both columns at
                  the bottom row. Hover (desktop) flips to the back face. */}
              <div className="map-flip map-flip-span">
                <div className="map-flip-inner">
                  <a
                    className="map-flip-face map-flip-front"
                    href={mapsHref}
                    target="_blank"
                    rel="noopener"
                    aria-label={`গুগল ম্যাপে ${config.venue.name}ের পথ নির্দেশ খুলুন`}
                  >
                    <svg viewBox="0 0 400 260" aria-hidden>
                      <rect width={400} height={260} fill="#f3e4c4" />
                      <g fill="#ead5a8">
                        <rect x={214} y={16} width={70} height={40} rx={4} />
                        <rect x={310} y={132} width={76} height={52} rx={4} />
                        <rect x={214} y={208} width={72} height={40} rx={4} />
                        <rect x={112} y={132} width={76} height={52} rx={4} />
                        <rect x={314} y={208} width={70} height={40} rx={4} />
                      </g>
                      <path d="M362 -5 C 392 60, 368 130, 388 200 C 402 240, 372 275, 400 290 L 400 -5 Z" fill="#a8cbd0" />
                      <text x={390} y={160} fontSize={11} fill="#4e7c84" transform="rotate(-90 390 160)" fontFamily="Tiro Bangla, serif">{config.labels.mapRiver}</text>
                      <ellipse cx={290} cy={108} rx={34} ry={15} fill="#a8cbd0" />
                      <text x={290} y={111} textAnchor="middle" fontSize={10} fill="#4e7c84" fontFamily="Hind Siliguri, sans-serif">পুকুর</text>
                      <text x={168} y={242} textAnchor="middle" fontSize={10} fill="#6b3a2e" fontFamily="Hind Siliguri, sans-serif" fontWeight={600}>কালিতলা</text>
                      <text x={330} y={201} textAnchor="middle" fontSize={10} fill="#6b3a2e" fontFamily="Hind Siliguri, sans-serif" fontWeight={600}>গঙ্গারামপুর</text>
                      <g fill="none" strokeLinecap="round">
                        <g stroke="#e0c690" strokeWidth={12}>
                          <path d="M200 0 V260" />
                          <path d="M110 260 C 180 196, 270 186, 400 176" />
                        </g>
                        <g stroke="#fffaf0" strokeWidth={9}>
                          <path d="M200 0 V260" />
                          <path d="M110 260 C 180 196, 270 186, 400 176" />
                        </g>
                      </g>
                      <path className="route" pathLength={1} d="M128 248 C 160 220, 186 208, 200 196 L 200 120 L 158 120 L 158 104" fill="none" stroke="#c1121f" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx={128} cy={248} r={6} fill="#fffaf0" stroke="#c1121f" strokeWidth={3} />
                      <g className="pin" transform="translate(158 104)">
                        <circle className="pulse" r={8} fill="#c1121f" opacity={0.35} />
                        <path d="M0 0 C -15 -18, -15 -40, 0 -40 C 15 -40, 15 -18, 0 0 Z" fill="#c1121f" stroke="#fffaf0" strokeWidth={2} />
                        <circle cy={-27} r={5.5} fill="#fffaf0" />
                      </g>
                      <g transform="translate(178 66)">
                        <rect width={104} height={26} rx={13} fill="#4e0912" />
                        <text x={52} y={17.5} textAnchor="middle" fontSize={12.5} fill="#f3d58f" fontFamily="Hind Siliguri, sans-serif">{config.labels.mapVenueBadge}</text>
                      </g>
                      <text x={158} y={56} textAnchor="middle" fontSize={11} fill="#6b3a2e" fontFamily="Hind Siliguri, sans-serif" fontWeight={600}>শুকদেবপুর</text>
                      <g transform="translate(36 230)" fontFamily="Hind Siliguri, sans-serif">
                        <circle r={16} fill="#fffaf0" stroke="#d4a04a" />
                        <path d="M0 -12 L4 0 L0 12 L-4 0 Z" fill="#c1121f" />
                        <text y={-19} textAnchor="middle" fontSize={10} fill="#6b3a2e">উ</text>
                      </g>
                    </svg>
                  </a>
                  <a
                    className="map-flip-face map-flip-back"
                    href={mapsHref}
                    target="_blank"
                    rel="noopener"
                    aria-hidden="true"
                  >
                    <span className="map-flip-pin">📍</span>
                    <span className="map-flip-cta g">গুগল ম্যাপে খুলুন</span>
                    <span className="map-flip-sub">{config.venue.name} · শুকদেবপুর</span>
                  </a>
                </div>
              </div>

              {/* Hand-drawn decorative map hidden while we show two venue
                  cards side-by-side (one pin doesn't fit two locations).
                  To re-enable: change the `false &&` below to just `true`. */}
              {false && (
              <a
                className="map-card"
                id="mapCard"
                href={mapsHref}
                target="_blank"
                rel="noopener"
                aria-label={`গুগল ম্যাপে ${config.venue.name}ের পথ নির্দেশ খুলুন`}
              >
                <svg viewBox="0 0 400 260" aria-hidden>
                  <rect width={400} height={260} fill="#f3e4c4" />
                  <g fill="#ead5a8">
                    <rect x={214} y={16} width={70} height={40} rx={4} />
                    <rect x={310} y={132} width={76} height={52} rx={4} />
                    <rect x={214} y={208} width={72} height={40} rx={4} />
                    <rect x={112} y={132} width={76} height={52} rx={4} />
                    <rect x={314} y={208} width={70} height={40} rx={4} />
                  </g>
                  {/* Punarbhaba river — ~36 px band on the east edge
                      (x≈362-400) matching real-world geography (Sukhdebpur
                      west, Punarbhaba east through Khayerban / Mahurkismat).
                      Covers the right sliver of the two right-column
                      buildings, which is fine — real buildings don't sit
                      inside the river anyway. */}
                  <path
                    d="M362 -5 C 392 60, 368 130, 388 200 C 402 240, 372 275, 400 290 L 400 -5 Z"
                    fill="#a8cbd0"
                  />
                  <text
                    x={390} y={160} fontSize={11} fill="#4e7c84"
                    transform="rotate(-90 390 160)"
                    fontFamily="Tiro Bangla, serif"
                  >
                    {config.labels.mapRiver}
                  </text>
                  {/* Larger পুকুর shifted west (cx 320 → 290) to open up the
                      right side for the river. Still clear of the venue badge
                      (ends y=92) and the right-column building (y=132+). */}
                  <ellipse cx={290} cy={108} rx={34} ry={15} fill="#a8cbd0" />
                  <text
                    x={290} y={111} textAnchor="middle" fontSize={10}
                    fill="#4e7c84" fontFamily="Hind Siliguri, sans-serif"
                  >
                    পুকুর
                  </text>
                  {/* Second pond removed — the gap between the pin, route
                      jog and building row was too tight to read cleanly.
                      The labeled পুকুর above carries the water feel alone. */}
                  {/* Neighbourhood name — moved further south (y 226 → 242)
                      and slightly west (x 178 → 168) so neither the N-S
                      road (x≈200) nor the diagonal from the SW clip it. */}
                  <text
                    x={168} y={242} textAnchor="middle" fontSize={10}
                    fill="#6b3a2e" fontFamily="Hind Siliguri, sans-serif"
                    fontWeight={600}
                  >
                    কালিতলা
                  </text>
                  {/* গঙ্গারামপুর — labels the south-east area of the map,
                      placed in the horizontal gap between the upper and
                      lower building rows (y=184-208 band), right of the
                      diagonal road. Matches real geography: Gangarampur
                      lies south of Sukhdebpur. */}
                  <text
                    x={330} y={201} textAnchor="middle" fontSize={10}
                    fill="#6b3a2e" fontFamily="Hind Siliguri, sans-serif"
                    fontWeight={600}
                  >
                    গঙ্গারামপুর
                  </text>
                  {/* Village road structure — simplified from the source's
                      Kolkata grid. Kept: one N-S trunk (Gangarampur-Sukhdebpur
                      Rd), one gentle E-W link coming in from the south.
                      Removed: dense secondary grid (that urban-grid look
                      doesn't fit a Dakshin Dinajpur village). */}
                  <g fill="none" strokeLinecap="round">
                    <g stroke="#e0c690" strokeWidth={12}>
                      <path d="M200 0 V260" />
                      <path d="M110 260 C 180 196, 270 186, 400 176" />
                    </g>
                    <g stroke="#fffaf0" strokeWidth={9}>
                      <path d="M200 0 V260" />
                      <path d="M110 260 C 180 196, 270 186, 400 176" />
                    </g>
                  </g>
                  {/* Route now jogs LEFT at the top (x=158) instead of right —
                      venue sits west of the N-S main street. */}
                  <path
                    className="route"
                    pathLength={1}
                    d="M128 248 C 160 220, 186 208, 200 196 L 200 120 L 158 120 L 158 104"
                    fill="none"
                    stroke="#c1121f"
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={128} cy={248} r={6} fill="#fffaf0" stroke="#c1121f" strokeWidth={3} />
                  {/* Pin moved from (262, 104) → (158, 104): west side of street */}
                  <g className="pin" transform="translate(158 104)">
                    <circle className="pulse" r={8} fill="#c1121f" opacity={0.35} />
                    <path
                      d="M0 0 C -15 -18, -15 -40, 0 -40 C 15 -40, 15 -18, 0 0 Z"
                      fill="#c1121f"
                      stroke="#fffaf0"
                      strokeWidth={2}
                    />
                    <circle cy={-27} r={5.5} fill="#fffaf0" />
                  </g>
                  {/* Badge sits to the right of the pin (badge x=178 → 282) —
                      still points at the venue, no overlap with pin shaft. */}
                  <g transform="translate(178 66)">
                    <rect width={104} height={26} rx={13} fill="#4e0912" />
                    <text
                      x={52} y={17.5} textAnchor="middle" fontSize={12.5}
                      fill="#f3d58f" fontFamily="Hind Siliguri, sans-serif"
                    >
                      {config.labels.mapVenueBadge}
                    </text>
                  </g>
                  {/* Village name sits ABOVE the pin icon — the pin head
                      starts at y≈64, so the label at y=56 clears it. Left
                      of the venue badge (badge x≥178), no horizontal clash. */}
                  <text
                    x={158} y={56} textAnchor="middle" fontSize={11}
                    fill="#6b3a2e" fontFamily="Hind Siliguri, sans-serif"
                    fontWeight={600}
                  >
                    শুকদেবপুর
                  </text>
                  {/* Compass moved to bottom-left — the right edge is now
                      occupied by the Punarbhaba river. */}
                  <g transform="translate(36 230)" fontFamily="Hind Siliguri, sans-serif">
                    <circle r={16} fill="#fffaf0" stroke="#d4a04a" />
                    <path d="M0 -12 L4 0 L0 12 L-4 0 Z" fill="#c1121f" />
                    <text y={-19} textAnchor="middle" fontSize={10} fill="#6b3a2e">উ</text>
                  </g>
                </svg>
                <span className="map-badge">{config.labels.mapBadge}</span>
              </a>
              )}
            </div>
          </div>
        </section>

        {/* 8 · Closing removed — reception section is now the final block.
            If you want the arch portrait + quote + footer back, restore
            from git history (commit 507c433 and earlier). */}
      </main>
    </div>
  );
}
