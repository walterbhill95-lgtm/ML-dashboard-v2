/* Paste the existing deployed Web App URL below. This intentionally keeps hosting separate from the dashboard URL. */
const API_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwsYYBPENLGUXWWpFupIh6eXaO-vZQDT_Cp5QlPUDqWpVEwWjdQaxArKW4B0ydtkg2K/exec';
const DEFAULT_GOALS = { portfolio: 250000, emergency: 25000, contributions: 18675, carPayoff: 28803.02 };
const $ = id => document.getElementById(id);
const valid = n => n !== null && n !== undefined && n !== '' && Number.isFinite(Number(n));
const money = n => valid(n) ? new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(n)) : '—';
const pct = n => valid(n) ? `${(Number(n)*100).toFixed(1)}%` : '—';
const text = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(data) {
  const raw=data.portfolio||{};
  const p={...raw, value:raw.value ?? raw.totalValue, cash:raw.cash ?? raw.cashPosition, emergencyFund:raw.emergencyFund ?? raw.cashPosition, carBalance:raw.carBalance ?? raw.carLoanBalance, dailyChange:raw.dailyChange ?? raw.dailyDollarGain, dailyChangePercent:raw.dailyChangePercent ?? raw.dailyPercentGain}, goals={...DEFAULT_GOALS,...(data.goals||{})};
  data.bills=(data.bills||[]).map(b=>({...b,name:b.name ?? b.description,dueDate:b.dueDate ?? b.date}));
  $('portfolio-value').textContent=money(p.value); $('contributions').textContent=money(p.contributions); $('cash-position').textContent=money(p.cash); $('ytd-return').textContent=pct(p.ytdReturn); $('ytd-growth').textContent=money(p.ytdGrowth);
  const ch=valid(p.dailyChange)?Number(p.dailyChange):NaN; const changePct=valid(p.dailyChangePercent)?pct(Math.abs(Number(p.dailyChangePercent))):'—'; $('daily-change').textContent=Number.isFinite(ch)?`${ch>=0?'+':'-'}${money(Math.abs(ch))} (${changePct} today)`:'No verified daily move available'; $('daily-change').className=`change ${Number.isFinite(ch)?(ch>=0?'positive':'negative'):''}`;
  $('updated-at').textContent=data.updatedAt?`Last updated ${new Date(data.updatedAt).toLocaleString()}`:'Last updated unavailable';
  const portfolioRatio=ratio(p.value,goals.portfolio); $('goal-status').textContent=Number.isFinite(portfolioRatio)?`${pct(portfolioRatio)} of portfolio goal`:'Progress update';
  renderMarkets(data.markets||data.market||{}); renderBills(data.bills||[]); renderGoals(p,goals); renderNews(data.headlines||[]); $('commentary').textContent=data.commentary||'Financial commentary is unavailable.';
  if(data.warnings?.length) showStatus(data.warnings.join(' '));
}
function ratio(value, goal){return valid(value)&&Number(goal)>0?Number(value)/Number(goal):NaN}
function renderMarkets(m){const labels={sp500:'S&P futures change',nasdaq:'Nasdaq futures change',oil:'WTI oil',vix:'VIX',bitcoin:'Bitcoin',tenYearYield:'10Y yield'}; $('market-grid').innerHTML=Object.entries(labels).map(([k,label])=>{const v=m[k], display=!valid(v)?'—':(['sp500','nasdaq','tenYearYield'].includes(k)?Number(v).toFixed(2)+'%':k==='vix'?Number(v).toFixed(2):money(v));return `<article><span>${label}</span><b>${display}</b></article>`}).join('')}
function renderBills(bills){$('bills').innerHTML=bills.length?bills.map(b=>`<article class="row"><div><b>${text(b.name)}</b><small>Due ${new Date(b.dueDate).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</small></div><strong>${money(b.amount)}</strong></article>`).join(''):'<p class="placeholder">No upcoming bills were returned.</p>'}
function renderGoals(p,g){const defs=[['Portfolio',p.value,g.portfolio],['Emergency fund',p.emergencyFund,g.emergency],['Annual contributions',p.contributions,g.contributions],['Car payoff',valid(p.carBalance)?g.carPayoff-p.carBalance:null,g.carPayoff]]; $('goals').innerHTML=defs.map(([n,v,goal])=>{const r=ratio(v,goal), w=Number.isFinite(r)?Math.min(100,Math.max(0,r*100)):0;return `<article class="goal"><div><b>${n}</b><small>${money(v)} of ${money(goal)}</small></div><strong>${pct(r)}</strong><i><em style="width:${w}%"></em></i></article>`}).join('')}
function renderNews(items){const safe=items.filter(h=>/^https?:\/\//i.test(h.link||'')); $('headlines').innerHTML=safe.length?safe.map(h=>`<article><span>${text(h.source||'News')}</span><h3><a href="${text(h.link)}" target="_blank" rel="noopener noreferrer">${text(h.title)}</a></h3><p>${text(h.description)}</p></article>`).join(''):'<p class="placeholder">News feeds are temporarily unavailable.</p>'}
function showStatus(message){const el=$('status');el.hidden=false;el.textContent=message}
async function load(){ $('current-date').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(new Date()); if(!API_ENDPOINT){showStatus('Set API_ENDPOINT in script.js to your existing Apps Script Web App URL.');render({});return} try{const res=await fetch(API_ENDPOINT,{headers:{Accept:'application/json'}});if(!res.ok)throw Error(`Request failed (${res.status})`);render(await res.json())}catch(e){showStatus('The dashboard could not reach its data service. Displayed values have not been estimated.');render({})}}
load();
