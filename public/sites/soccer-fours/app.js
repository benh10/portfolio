// SoccerFours mobile prototype: rows, spots meters, menu, booking flow (no real payment)
const VENUES = [
  { id:'bc', place:'BEACH CHALET', day:'MONDAY', days:'MONDAYS', area:'GOLDEN GATE PARK', img:'/sites/soccer-fours/img/beach.jpg',
    alt:'Beach Chalet field at dusk under the floodlights', maps:'https://maps.google.com/?q=Beach+Chalet+Soccer+Fields+San+Francisco',
    dates:[['MON 14 DEC','20261214',6],['MON 21 DEC','20261221',31],['MON 28 DEC','20261228',40]] },
  { id:'fs', place:'FRANKLIN SQUARE', day:'WEDNESDAY', days:'WEDNESDAYS', area:'THE MISSION', img:'/sites/soccer-fours/img/franklin.jpg',
    alt:'Franklin Square field at dusk, Victorian houses behind', maps:'https://maps.google.com/?q=Franklin+Square+San+Francisco',
    dates:[['WED 16 DEC','20261216',9],['WED 23 DEC','20261223',34],['WED 30 DEC','20261230',40]] },
];
// every dated session the page can book (placeholder dates: the next three weeks)
const NIGHTS = VENUES.flatMap(v => v.dates.map(([date,ymd,left]) => ({
  id:`${v.id}-${ymd}`, date, day:v.day, place:v.place, area:v.area, left, maps:v.maps, time:date, start:`${ymd}T190000`, end:`${ymd}T200000` })))
  .sort((a,b) => a.start.localeCompare(b.start));
const PASSES = [
  { id:'pmon', time:'MON', place:'BEACH CHALET', meta:'30 NOV – 22 FEB', price:'$132', desc:'12 sessions / Mondays', title:'MONDAYS', maps:VENUES[0].maps },
  { id:'pwed', time:'WED', place:'FRANKLIN SQ', meta:'2 DEC – 24 FEB', price:'$120', desc:'11 sessions / Wednesdays', title:'WEDNESDAYS', maps:VENUES[1].maps },
  { id:'pboth', time:'MON + WED', place:'BOTH NIGHTS', meta:'WINTER PASS', price:'$200', desc:'Every session / both nights', title:'BOTH NIGHTS', maps:VENUES[0].maps, chalk:true },
];
// spots only show once a night is close to full (Ben)
const ALMOST_FULL = 10;
const SLASH = '<i class="slash"></i>';
const $ = (s, r=document) => r.querySelector(s);

function bar(label, cls, attrs=''){
  return `<button class="bar bar--s ${cls}" ${attrs}><span class="label">${label}</span><i class="arrow"></i></button>`;
}
function meter(left, word='spots left'){
  // 10 leaning blocks, one per 4 spots
  return `<div class="spots"><div class="meter" data-left="${Math.round(left/4)}" aria-hidden="true">${'<i></i>'.repeat(10)}</div><span class="body small">${left} ${word}</span></div>`;
}
function renderRows(){
  // one quiet row per night: name + small BOOK bar, one line of body text, a thin spots meter
  const row = (title, button, line, extra='') => `
    <div class="row">
      <div class="info"><h3 class="hl h22 time">${title}</h3><p class="body small">${line}</p>${extra}</div>
      ${button}
    </div>`;
  // Pick a night (Ben's H3b): the next two nights as big buttons, later dates in a quiet week list
  const nice = d => d.replace(/^(\w)(\w+) (\d+) (\w)(\w+)$/, (m,a,b,c,e,f) => `${a}${b.toLowerCase()} ${c} ${e}${f.toLowerCase()}`);
  const full = n => `This ${n.day[0]}${n.day.slice(1).toLowerCase()}, ${n.date.split(' ').slice(1).map((w,i)=>i?w[0]+w.slice(1).toLowerCase():w).join(' ')}`;
  const spots = (n, word) => n.left <= ALMOST_FULL ? ` <b class="few">/ ${n.left} ${word}</b>` : '';
  $('[data-next]').innerHTML = NIGHTS.slice(0,2).map(n => `
    <button class="night-btn" data-book="${n.id}">
      <span class="info"><span class="body strong"><span class="d-full">${full(n)}</span><span class="d-short">${nice(n.date)}</span></span>
        <span class="body small"><span class="muted">${cap(n.place)}<span class="d-full"> / 7–8PM</span></span>${spots(n,'<span class="d-full">spots </span>left')}</span></span>
      <span class="go label l14">BOOK <i class="arrow"></i></span>
    </button>`).join('');
  const weeks = [['NEXT WEEK', NIGHTS.slice(2,4)], ['WEEK AFTER', NIGHTS.slice(4,6)]];
  $('[data-later-list]').innerHTML = weeks.map(([w, ns]) => `
    <p class="label l12 week">${w}</p>${ns.map(n => `
    <button class="date-row" data-book="${n.id}">
      <span class="d"><span class="body strong">${nice(n.date)}</span><span class="body small muted">${cap(n.place)} / 7–8PM</span></span>
      <span class="book label l12">BOOK <i class="arrow"></i></span>
    </button>`).join('')}`).join('');
  // pass rows use the same card + Night block as Pick a night
  $('[data-pass-rows]').innerHTML = PASSES.map(p => `<button class="night-btn" data-buy="${p.id}">
      <span class="info"><span class="body strong">${cap(p.title)}</span>
        <span class="body small"><span class="muted">${p.chalk ? 'Beach Chalet and Franklin Square' : `${cap(p.place)} / ${cap(p.meta)}`}</span></span></span>
      <span class="go label l14">${p.price} <i class="arrow"></i></span></button>`).join('');
}
const cap = s => s.toLowerCase().replace(/\b([a-z])/g, m => m.toUpperCase()).replace(/\bSq\b/,'Square');

// spots meters fill tick by tick when they scroll into view
function fillMeter(m){
  const left = +m.dataset.left, ticks = [...m.children];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ticks.forEach((t,i) => { if(i < left) reduce ? t.classList.add('on') : setTimeout(() => t.classList.add('on'), 60*i); });
}
function observe(){
  const io = new IntersectionObserver(es => es.forEach(e => {
    if(!e.isIntersecting) return;
    if(e.target.classList.contains('meter')) fillMeter(e.target); else e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold:.4 });
  document.querySelectorAll('.meter').forEach(n => io.observe(n));
}

// ---------- sheets ----------
const open = id => { const s = document.getElementById(id); s.hidden = false; document.body.style.overflow='hidden'; s.querySelector('.screen').scrollTop = 0; };
const close = id => { document.getElementById(id).hidden = true; if(![...document.querySelectorAll('.sheet')].some(s=>!s.hidden)) document.body.style.overflow=''; };
const closeAll = () => document.querySelectorAll('.sheet').forEach(s => close(s.id));

let current = null;
function checkout(item, kind){
  current = { ...item, kind };
  if(kind === 'night'){
    $('[data-co-kicker]').textContent = item.date;
    $('[data-co-title]').textContent = '7–8PM';
    $('[data-co-place]').innerHTML = item.place + ` ${SLASH} ${item.area}`;
    $('[data-co-desc]').textContent = '1 session / 60 min';
    $('[data-co-price]').textContent = '$12';
  } else {
    $('[data-co-kicker]').textContent = 'WINTER SEASON';
    $('[data-co-title]').textContent = item.title;
    $('[data-co-place]').innerHTML = `${item.place} ${SLASH} ${item.meta}`;
    $('[data-co-desc]').textContent = item.desc;
    $('[data-co-price]').textContent = item.price;
  }
  updatePay();
  open('sheet-checkout');
}
function updatePay(){ $('[data-pay]').disabled = !$('#name').value.trim(); }

function done(){
  const name = ($('#name').value.trim() || 'friend').toUpperCase();
  $('[data-done-kicker]').textContent = `YOU'RE IN, ${name}`;
  if(current.kind === 'night'){
    $('[data-done-l1]').textContent = 'SEE YOU';
    $('[data-done-l2]').textContent = current.day;
    $('[data-done-meta]').innerHTML = `${current.date} ${SLASH} 7PM ${SLASH} ${current.place}`;
    const cal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('SoccerFours 4v4')}&dates=${current.start}/${current.end}&ctz=America/Los_Angeles&location=${encodeURIComponent(current.place+', San Francisco')}`;
    $('[data-cal]').href = cal; $('[data-cal]').target = '_blank';
  } else {
    $('[data-done-l1]').textContent = 'ALL';
    $('[data-done-l2]').textContent = 'WINTER';
    $('[data-done-meta]').innerHTML = `${current.title} ${SLASH} ${current.place}`;
    $('[data-cal]').removeAttribute('href');
  }
  $('[data-dir]').href = current.maps;
  close('sheet-checkout'); close('sheet-pass');
  open('sheet-done');
}

document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if(!t) return;
  if(t.dataset.book){ e.preventDefault(); checkout(NIGHTS.find(n=>n.id===t.dataset.book),'night'); }
  else if('later' in t.dataset){ e.preventDefault(); const l=$('[data-later-list]'); l.hidden=!l.hidden; t.setAttribute('aria-expanded', String(!l.hidden)); }
  else if('openPass' in t.dataset){ e.preventDefault(); toggleMenu(false); open('sheet-pass'); }
  else if(t.dataset.buy){ e.preventDefault(); checkout(PASSES.find(p=>p.id===t.dataset.buy),'pass'); }
  else if('close' in t.dataset){ e.preventDefault(); close(t.closest('.sheet').id); }
  else if('closeAll' in t.dataset){ e.preventDefault(); closeAll(); }
  else if('pay' in t.dataset){ e.preventDefault(); if(!t.disabled) done(); }
  else if(t.classList.contains('menu-btn')){ toggleMenu(); }
  else if(t.classList.contains('menu-link')){ toggleMenu(false); }
});
$('#name').addEventListener('input', updatePay);

function toggleMenu(force){
  const m = $('.menu'), b = $('.menu-btn');
  const show = force ?? m.hidden;
  m.hidden = !show; b.setAttribute('aria-expanded', show); document.body.classList.toggle('menu-open', show);
}

renderRows();
observe();
// review shortcuts: #demo-pass, #demo-checkout, #demo-done open a flow screen directly
({ '#demo-pass':()=>open('sheet-pass'), '#demo-checkout':()=>checkout(NIGHTS[0],'night'),
   '#demo-done':()=>{ checkout(NIGHTS[0],'night'); $('#name').value='Ben'; done(); } })[location.hash]?.();
