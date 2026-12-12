// SoccerFours mobile prototype: rows, spots meters, menu, booking flow (no real payment)
const NIGHTS = [
  { id:'mon', time:'MON 7PM', place:'BEACH CHALET', left:36, date:'MON 14 DEC', day:'MONDAY',
    maps:'https://maps.google.com/?q=Beach+Chalet+Soccer+Fields+San+Francisco', start:'20261214T190000', end:'20261214T200000' },
  { id:'wed', time:'WED 7PM', place:'FRANKLIN SQUARE', left:38, date:'WED 16 DEC', day:'WEDNESDAY',
    maps:'https://maps.google.com/?q=Franklin+Square+San+Francisco', start:'20261216T190000', end:'20261216T200000' },
];
const PASSES = [
  { id:'pmon', time:'MON', place:'BEACH CHALET', meta:'30 NOV – 22 FEB', price:'$132', desc:'12 sessions · Mondays', title:'MONDAYS', maps:NIGHTS[0].maps },
  { id:'pwed', time:'WED', place:'FRANKLIN SQ', meta:'2 DEC – 24 FEB', price:'$120', desc:'11 sessions · Wednesdays', title:'WEDNESDAYS', maps:NIGHTS[1].maps },
  { id:'pboth', time:'MON + WED', place:'BOTH NIGHTS', meta:'WINTER PASS', price:'$200', desc:'Every session · both nights', title:'BOTH NIGHTS', maps:NIGHTS[0].maps, chalk:true },
];
const SLASH = '<i class="slash"></i>';
const $ = (s, r=document) => r.querySelector(s);

function bar(label, cls, attrs=''){
  return `<button class="bar bar--s ${cls}" ${attrs}><span class="label">${label}</span><i class="arrow"></i></button>`;
}
function meter(left){
  // 10 leaning blocks, one per 4 spots
  return `<div class="spots"><div class="meter" data-left="${Math.round(left/4)}" aria-hidden="true">${'<i></i>'.repeat(10)}</div><span class="body small">${left} spots left</span></div>`;
}
function renderRows(){
  // one quiet row per night: name + small BOOK bar, one line of body text, a thin spots meter
  const row = (title, button, line, extra='') => `
    <div class="row">
      <div class="info"><h3 class="hl h22 time">${title}</h3><p class="body small">${line}</p>${extra}</div>
      ${button}
    </div>`;
  $('[data-rows]').innerHTML =
    NIGHTS.map(n => row(n.time, bar('BOOK','bar--night',`data-book="${n.id}"`),
      cap(n.place), meter(n.left))).join('') +
    row('ALL WINTER', bar('PASS','bar--chalk','data-open-pass'), 'Season pass, Mon or Wed, from $120');
  $('[data-pass-rows]').innerHTML = PASSES.map(p =>
    row(p.title, bar(p.price,'bar--night',`data-buy="${p.id}"`), p.chalk ? 'Beach Chalet and Franklin Square' : `${cap(p.place)} · ${cap(p.meta)}`)).join('');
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
  document.querySelectorAll('.meter,[data-grow]').forEach(n => io.observe(n));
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
    $('[data-co-place]').innerHTML = item.place + (item.id==='mon' ? ` ${SLASH} GOLDEN GATE PARK` : ` ${SLASH} MISSION`);
    $('[data-co-desc]').textContent = '1 session · 60 min';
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
