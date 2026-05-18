// ViArc v3 — interactivity

// ── Reveal on scroll ──
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ── Cursor blob ──
const blob = document.getElementById('blob');
if (blob) {
  let tx = 0, ty = 0, x = 0, y = 0;
  window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
  function loop() {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    blob.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  }
  loop();
}

// ── Manifesto: word-by-word highlight on scroll ──
const manifestoWords = document.querySelectorAll('.manifesto .word');
if (manifestoWords.length) {
  const block = document.querySelector('.manifesto .body');
  function lightUp() {
    const r = block.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.9;
    const end = vh * 0.2;
    const top = r.top;
    let p = (start - top) / (start - end);
    p = Math.max(0, Math.min(1, p));
    const total = manifestoWords.length;
    const lit = Math.floor(p * total);
    manifestoWords.forEach((w, i) => w.classList.toggle('lit', i < lit));
  }
  window.addEventListener('scroll', lightUp, { passive: true });
  lightUp();
}

// ── VIDEO WALL — featured case swapper ──
const CASES = [
  { id:1,  brand:"DAWN COFFEE",  name:"On the Go",              canvas:1,  ctr:"+312%", desc:"Series of 8 coffee spots for quick-service. Localised for US/UK/AU. Launched across Reels and TikTok.",                      chips:["FMCG","Reels","00:30","US·UK·AU"]     },
  { id:2,  brand:"APEX BANK",    name:"Deposit in a Minute",    canvas:2,  ctr:"×4.1",  desc:"Performance campaign for fintech. 12 A/B versions in 36 hours, CPL reduced by 38%.",                                          chips:["FINTECH","Vertical","00:15","A/B ×12"] },
  { id:3,  brand:"FORESTLY",     name:"Forest as a Service",    canvas:3,  ctr:"+218%", desc:"Presentation video for a reforestation subscription. Ambient score, AI compositing throughout.",                               chips:["GREEN","Cinemag","00:45","Score AI"]   },
  { id:4,  brand:"AURUM",        name:"Series of 6",            canvas:4,  ctr:"×2.8",  desc:"Beauty brand: one hero, six products. AI face-lock keeps the talent consistent across the entire series.",                    chips:["BEAUTY","Series ×6","00:20","Face‑lock"]},
  { id:5,  brand:"TABULAR",      name:"Release 3.0",            canvas:5,  ctr:"+540%", desc:"SaaS version launch. Cinematic script with live UI demo in-shot — no screen recording.",                                      chips:["SAAS","Launch","00:60","UI in‑shot"]   },
  { id:6,  brand:"COSMONAUT",    name:"Store Opening",          canvas:6,  ctr:"×3.6",  desc:"Retail: AI-animated storefront built for an opening campaign. Local geo-targeting baked in.",                                 chips:["RETAIL","Local","00:30","Geo‑targeted"]},
  { id:7,  brand:"PHASE",        name:"Race to Bedtime",        canvas:7,  ctr:"+186%", desc:"Mobile game. Dynamic cut-sync, voiceover locked to BPM, delivered in 9:16.",                                                  chips:["GAMING","9:16","00:15","BPM cut"]      },
  { id:8,  brand:"NORTHBOUND",   name:"The North Calls",        canvas:8,  ctr:"×2.4",  desc:"Travel brand: cinemagraph series. Minimal graphics, maximum atmosphere. Zero stock footage.",                                 chips:["TRAVEL","Cinemag","00:45","Ambient"]   },
  { id:9,  brand:"DEALPRO",      name:"Contract in 90 Seconds", canvas:9,  ctr:"+410%", desc:"B2B SaaS explainer. 'Problem → demo → offer' script across 3 industry verticals.",                                           chips:["B2B","Explain","01:30","×3 verticals"] },
  { id:10, brand:"OPALINE",      name:"Silver · Winter",        canvas:10, ctr:"×3.2",  desc:"Jewellery brand. Studio lighting, slow dolly — every frame fully generated.",                                                 chips:["LUXURY","Studio","00:30","Dolly"]      },
  { id:11, brand:"HEARTY",       name:"Not Your Average Bowl",  canvas:11, ctr:"+265%", desc:"Healthy food brand. Comedic script with one actor in six different looks.",                                                    chips:["FMCG","Humor","00:20","×6 looks"]      },
  { id:12, brand:"VEKTOR",       name:"Q2 Keynote",             canvas:12, ctr:"×2.9",  desc:"Corporate conference announcement. Dynamic speaker pack — 24 cut versions delivered in 72 hours.",                            chips:["EVENT","Series","00:30","24 cuts"]     },
];

function renderNow(caseObj) {
  const stage = document.querySelector('.now .stage');
  if (!stage) return;
  // swap canvas layer
  const layers = stage.querySelectorAll('.layer');
  layers.forEach(l => l.classList.remove('on'));
  const newLayer = document.createElement('div');
  newLayer.className = 'layer';
  newLayer.innerHTML = `
    <div class="canvas canvas-${caseObj.canvas}"></div>
    <div class="scan"></div>
    <div class="grain"></div>
    <div class="vignette"></div>
  `;
  stage.appendChild(newLayer);
  // remove old layers after fade
  setTimeout(() => {
    layers.forEach(l => l.remove());
    newLayer.classList.add('on');
  }, 30);

  document.querySelector('.now .stage .caption').innerHTML = `«${caseObj.name}»`;
  document.querySelector('.now .info .name').textContent = caseObj.name;
  document.querySelector('.now .info .brand').textContent = caseObj.brand;
  document.querySelector('.now .info .ctr b').textContent = caseObj.ctr;
  document.querySelector('.now .desc').innerHTML = caseObj.desc;
  document.querySelector('.now .meta-row').innerHTML = caseObj.chips.map(c => `<span class="chip">${c}</span>`).join('');

  document.querySelectorAll('.vcard').forEach(c => {
    c.classList.toggle('active', Number(c.dataset.id) === caseObj.id);
  });
}

function buildWall() {
  const cols = document.querySelectorAll('.wall-col');
  if (!cols.length) return;
  // distribute cases across 3 columns
  const buckets = [[], [], []];
  CASES.forEach((c, i) => buckets[i % 3].push(c));

  cols.forEach((col, idx) => {
    const track = col.querySelector('.wall-track');
    const items = buckets[idx];
    // duplicate items so animation loops seamlessly
    const html = [...items, ...items].map(c => `
      <article class="vcard" data-id="${c.id}">
        <div class="canvas canvas-${c.canvas}"></div>
        <div class="grain"></div>
        <div class="vignette"></div>
        <div class="top">
          <span>CASE ${String(c.id).padStart(2,'0')}</span>
          <span>${c.chips[2]}</span>
        </div>
        <div class="bot">
          <span>${c.brand}</span>
          <span class="play">▶</span>
        </div>
      </article>
    `).join('');
    track.innerHTML = html;
  });

  // click handlers
  document.querySelectorAll('.vcard').forEach(card => {
    card.addEventListener('click', () => {
      const id = Number(card.dataset.id);
      const caseObj = CASES.find(c => c.id === id);
      if (caseObj) {
        renderNow(caseObj);
        // smooth scroll the "now showing" into view on mobile
        if (window.innerWidth < 1100) {
          document.querySelector('.now').getBoundingClientRect();
        }
      }
    });
  });

  // initialize NOW SHOWING
  renderNow(CASES[0]);
}
buildWall();

// ── Cost ticker animation on pain block ──
const costTicker = document.querySelector('[data-cost-ticker]');
if (costTicker) {
  const target = Number(costTicker.dataset.target);
  let cur = 0;
  const obs = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting && cur === 0) {
        const start = performance.now();
        const dur = 1400;
        function tick(t){
          const p = Math.min(1, (t - start)/dur);
          const eased = 1 - Math.pow(1 - p, 3);
          cur = Math.round(target * eased);
          costTicker.textContent = cur.toLocaleString('en-US');
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        obs.disconnect();
      }
    });
  }, { threshold: .4 });
  obs.observe(costTicker);
}
