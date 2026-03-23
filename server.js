const express = require('express');
const cors = require('cors');
const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

let PptxGenJS = null;
try { PptxGenJS = require('pptxgenjs'); console.log('✅ pptxgenjs OK'); }
catch (e) { console.warn('⚠️  pptxgenjs brak — npm install pptxgenjs'); }

const app = express();
const PORT = process.env.PORT || 3000;
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 300_000 });

// Wybor modelu: haiku = tanszy, sonnet = lepszy
const MODEL = process.env.MODEL || 'claude-haiku-4-5-20251001';

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (req, res) => res.json({
  status: 'ok', version: '5.0.0', model: MODEL, timestamp: new Date().toISOString()
}));

// ═══════════════════════════════════════════════════════════
// GENERATE PROFILE
// ═══════════════════════════════════════════════════════════
app.post('/api/generate-profile', async (req, res) => {
  const { company, website, language, emisData } = req.body;
  if (!company?.trim() || company.trim().length < 2)
    return res.status(400).json({ success: false, error: 'Nazwa firmy jest wymagana.' });

  const lang = language === 'pl' ? 'POLISH' : 'ENGLISH';
  const target = website?.trim() ? `${company.trim()} (website: ${website.trim()})` : company.trim();
  const today = new Date().toISOString().split('T')[0];
  const yr = new Date().getFullYear();

  console.log(`\n[${new Date().toISOString()}] Analiza (${lang}): "${target}"`);

  const SYSTEM = `You are a senior M&A Partner at a top-tier investment bank.
Respond ONLY with a single valid JSON object. No markdown fences. No text before or after.
Today: ${today}. ALL text values in ${lang}.
${emisData ? `User financial data (primary source): ${emisData}` : ''}

RULES:
- trading_comps: ONLY real companies on real exchanges in SAME sector. Never invent.
- founded = year incorporated, NOT IPO. ipo_year is separate field.
- football_field: ev = multiple × ebitda_base. EV ≠ Market Cap.
- All financial numbers in same unit (mln OR mld).
- Return ONLY valid JSON.

JSON schema:
{
  "company_name":"string","ticker":"TICKER:EXCHANGE or null","is_public":false,
  "sector":"string","subsector":"string","headquarters":"City, Country",
  "founded":"YYYY","ipo_year":"YYYY or null","employees":"string",
  "ownership_type":"Public/Private/PE-backed/State-owned/Family-owned",
  "website":"URL or null","description":"3-4 sentences","market_position":"string",
  "financials":{
    "currency":"PLN","unit":"mln",
    "years":[{"year":2023,"revenue":0.0,"ebitda":0.0,"net_profit":0.0,"ebitda_margin":0.0,"yoy_growth":0.0,"is_estimate":false,"source":"string"}],
    "financial_commentary":[{"insight":"investment insight","implication":"investor implication","source_name":"string","url":"URL or null","date":"YYYY-MM"}]
  },
  "management":[{"rank":1,"name":"string","title":"string","background":"string","linkedin":"URL or null","info_url":"URL or null","years_at_company":"string or null"}],
  "ownership":{
    "structure_description":"string",
    "shareholders":[{"name":"string","stake_pct":0.0,"type":"string","country":"string","since":"YYYY or null","source":"string","source_url":"URL or null","source_date":"YYYY-MM or null"}],
    "subsidiaries":[{"name":"string","stake_pct":100.0,"country":"string","activity":"string"}]
  },
  "business_segments":[{"name":"string","revenue_share_pct":0.0,"revenue_nominal":0.0,"revenue_currency":"PLN","revenue_unit":"mln","year":2023,"description":"string","source_url":"URL or null"}],
  "recent_news":[{"date":"YYYY-MM","headline":"string","summary":"string","url":"REAL URL","category":"M&A/Earnings/Leadership/Regulatory/Product/Other"}],
  "market_data":{"market_name":"string","market_size_value":0.0,"market_size_currency":"EUR","market_size_unit":"mld","market_size_year":2023,"market_size_source":"string","market_size_url":"URL or null","cagr_pct":0.0,"cagr_from_year":2023,"cagr_to_year":2028,"cagr_source":"string","cagr_url":"URL or null","market_notes":"string"},
  "competitors":[{"name":"string","ticker":"TICKER or null","description":"2 sentences","market_position":"string","revenue_approx":"string","key_differentiator":"string","website":"URL or null"}],
  "ma_activity":{
    "company_ma":[{"date":"YYYY-MM","type":"Acquisition/Divestiture/Merger/JV/IPO","description":"string","target_or_buyer":"string","value":"string","rationale":"string","url":"URL or null"}],
    "sector_ma_summary":"2-3 sentences",
    "sector_ma_deals":[{"date":"YYYY-MM","target":"string","acquirer":"string","value":"string","multiple":"Nx EV/EBITDA or null","url":"URL or null"}]
  },
  "potential_acquirers":{
    "strategic":[{"tier":1,"name":"string","country":"string","description":"string","rationale":"string","fit_score":0,"precedent":"string or null"}],
    "financial":[{"tier":1,"name":"string","type":"PE/VC/Infrastructure Fund","aum_approx":"string or null","rationale":"string","fit_score":0,"portfolio_fit":"string"}]
  },
  "valuation":{
    "ebitda_base":0.0,"ebitda_base_year":2023,"currency":"PLN","unit":"mln",
    "current_market_cap":0.0,"current_ev":0.0,"current_ev_ebitda_multiple":0.0,
    "current_ev_source":"URL or null","net_debt":0.0,
    "analyst_targets":[{"analyst":"string","target_price":0.0,"target_ev":0.0,"ev_ebitda_implied":0.0,"rating":"Buy/Hold/Sell","date":"YYYY-MM","url":"URL or null"}],
    "trading_comps":[{"company":"VERIFIED","exchange":"real exchange","ticker":"real ticker","ev_ebitda_ltm":0.0,"ev_ebitda_ntm":0.0,"revenue_growth":0.0,"ebitda_margin":0.0,"why_comparable":"string","source_url":"URL or null"}],
    "transaction_comps":[{"date":"YYYY-MM","target":"string","acquirer":"string","ev_ebitda":0.0,"ev_value":0.0,"ev_currency":"EUR","sector":"string","source":"string","url":"real URL"}],
    "stock_data":{"available":false,"price_current":0.0,"price_52w_high":0.0,"price_52w_low":0.0,"shares_outstanding":0.0,"net_debt":0.0,"ev_at_52w_high":0.0,"ev_at_52w_low":0.0,"ev_at_current":0.0,"currency":"PLN","source_url":"URL or null"},
    "football_field":[
      {"method":"EV/EBITDA Trading Comps","method_key":"trading_comps","weight_pct":40,"multiple_low":0.0,"multiple_high":0.0,"multiple_base":0.0,"ev_low":0.0,"ev_high":0.0,"ev_base":0.0},
      {"method":"EV/EBITDA Transaction Comps","method_key":"transaction_comps","weight_pct":40,"multiple_low":0.0,"multiple_high":0.0,"multiple_base":0.0,"ev_low":0.0,"ev_high":0.0,"ev_base":0.0},
      {"method":"52-Week High / Low (Market)","method_key":"52w_range","weight_pct":20,"multiple_low":null,"multiple_high":null,"multiple_base":null,"ev_low":0.0,"ev_high":0.0,"ev_base":0.0,"is_public_only":true}
    ],
    "optimal_ev_low":0.0,"optimal_ev_high":0.0,"optimal_ev_base":0.0,"optimal_rationale":"string"
  },
  "swot":{
    "strengths":[{"text":"string","category":"Financial/Operational/Market/Brand"}],
    "weaknesses":[{"text":"string","category":"Financial/Operational/Market/Regulatory"}],
    "opportunities":[{"text":"string","category":"Market/Technology/M&A/Regulatory"}],
    "threats":[{"text":"string","category":"Competition/Macro/Regulatory/Technology"}]
  },
  "investment_scoring":{
    "total_score":0,"recommendation":"Strong Buy/Buy/Hold/Sell/Strong Sell",
    "financial_block":{"label":"Finansowe","score":0,"max":25,"items":[
      {"factor":"Wzrost przychodow","score":0,"max":6,"comment":"string"},
      {"factor":"Marza EBITDA","score":0,"max":7,"comment":"string"},
      {"factor":"Generowanie gotowki","score":0,"max":6,"comment":"string"},
      {"factor":"Bilans i dzwignia","score":0,"max":6,"comment":"string"}]},
    "operational_block":{"label":"Operacyjne","score":0,"max":25,"items":[
      {"factor":"Jakosc zarzadu","score":0,"max":7,"comment":"string"},
      {"factor":"Model biznesowy","score":0,"max":7,"comment":"string"},
      {"factor":"Efektywnosc","score":0,"max":6,"comment":"string"},
      {"factor":"Innowacje","score":0,"max":5,"comment":"string"}]},
    "market_block":{"label":"Rynkowe","score":0,"max":25,"items":[
      {"factor":"Wielkosc rynku","score":0,"max":7,"comment":"string"},
      {"factor":"Pozycja konkurencyjna","score":0,"max":7,"comment":"string"},
      {"factor":"Atrakcyjnosc wyceny","score":0,"max":6,"comment":"string"},
      {"factor":"Potencjal exit","score":0,"max":5,"comment":"string"}]},
    "risk_block":{"label":"Ryzyko","score":0,"max":25,"items":[
      {"factor":"Ryzyko regulacyjne","score":0,"max":7,"comment":"string"},
      {"factor":"Ryzyko makro","score":0,"max":6,"comment":"string"},
      {"factor":"Ryzyko konkurencji","score":0,"max":6,"comment":"string"},
      {"factor":"ESG","score":0,"max":6,"comment":"string"}]},
    "scoring_rationale":"string"
  },
  "sources":[{"title":"string","url":"real URL","type":"Annual Report/News/Analyst/Exchange/Database","date":"YYYY"}]
}`;

  try {
    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 8000,
      system: SYSTEM,
      messages: [{ role: 'user', content: `Analyze: ${target}. Search web extensively. Return only valid JSON.` }],
      tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 10 }],
    });

    let raw = '';
    let searches = 0;
    for (const b of msg.content) {
      if (b.type === 'text') raw += b.text;
      if (b.type === 'tool_use' && b.name === 'web_search') searches++;
    }

    raw = raw.trim()
      .replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```\s*$/i, '').trim();

    // Wytnij JSON { ... }
    const j1 = raw.indexOf('{'), j2 = raw.lastIndexOf('}');
    if (j1 !== -1 && j2 > j1) raw = raw.slice(j1, j2 + 1);

    let parsed;
    try { parsed = JSON.parse(raw); }
    catch (e) {
      // Sprobuj naprawic nagie nowe linie w stringach
      let fixed = '', inStr = false, esc = false;
      for (const c of raw) {
        if (esc) { fixed += c; esc = false; continue; }
        if (c === '\\') { fixed += c; esc = true; continue; }
        if (c === '"') { inStr = !inStr; fixed += c; continue; }
        if (inStr && c === '\n') { fixed += '\\n'; continue; }
        if (inStr && c === '\r') continue;
        fixed += c;
      }
      parsed = JSON.parse(fixed);
    }

    console.log(`  ✅ OK — ${searches} searches, model: ${MODEL}`);
    res.json({ success: true, data: parsed, meta: { searchesUsed: searches, model: MODEL, generatedAt: new Date().toISOString() } });

  } catch (err) {
    console.error('❌', err.message?.substring(0, 200));
    let msg = err.message || 'Nieznany blad';
    if (err.status === 400 && msg.includes('credit')) msg = 'Brak srodkow na koncie Anthropic. Dolad na console.anthropic.com → Plans & Billing.';
    else if (err.status === 401) msg = 'Bledny klucz API. Sprawdz ANTHROPIC_API_KEY w .env';
    else if (err.status === 429) msg = 'Przekroczono limit. Poczekaj chwile i sprobuj ponownie.';
    else if (err.status === 529 || msg.includes('overload')) msg = 'Serwery Claude przeciazone. Sprobuj za 30s.';
    res.status(500).json({ success: false, error: msg });
  }
});

// ═══════════════════════════════════════════════════════════
// CHAT
// ═══════════════════════════════════════════════════════════
app.post('/api/chat', async (req, res) => {
  const { profileSummary, history, question, language, companyName } = req.body;
  if (!question?.trim()) return res.status(400).json({ success: false, error: 'Brak pytania' });

  const lang = language === 'pl' ? 'POLISH' : 'ENGLISH';
  const system = `You are a senior M&A analyst for ${companyName || 'this company'}.
Answer in ${lang}. Be concise (3-5 sentences). Use specific numbers.
Only discuss what is in the provided profile.

PROFILE SUMMARY:
${profileSummary || 'No data.'}`;

  const messages = [
    ...(history || []).slice(-6),
    { role: 'user', content: question }
  ];

  try {
    const msg = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 400,
      system,
      messages,
    });
    res.json({ success: true, reply: msg.content.map(b => b.text || '').join('').trim() });
  } catch (err) {
    let msg = err.message || 'Blad';
    if (err.status === 400 && msg.includes('credit')) msg = 'Brak srodkow na koncie Anthropic.';
    else if (err.status === 429) msg = 'Zbyt wiele zapytan. Poczekaj 10s.';
    res.status(500).json({ success: false, error: msg });
  }
});

// ═══════════════════════════════════════════════════════════
// PPTX EXPORT
// ═══════════════════════════════════════════════════════════
app.post('/api/export-pptx', async (req, res) => {
  const { data } = req.body;
  if (!data) return res.status(400).json({ success: false, error: 'Brak danych' });
  if (!PptxGenJS) return res.status(503).json({ success: false, error: 'Brak pptxgenjs. Uruchom: npm install pptxgenjs' });

  try {
    const prs = new PptxGenJS();
    prs.layout = 'LAYOUT_WIDE';
    const BG='08090e', TE='00d4aa', VI='6366f1', AM='c8a94e', WH='e8ecf5', MU='9aa8bc', GR='161b26';

    const addSlide = (title) => {
      const s = prs.addSlide();
      s.background = { color: BG };
      s.addShape(prs.ShapeType.rect, { x:0, y:0, w:13.33, h:0.55, fill:{color:GR} });
      s.addText(title, { x:0.4, y:0.1, w:10, h:0.38, fontSize:13, bold:true, color:WH, fontFace:'Calibri' });
      s.addText(data.company_name||'', { x:10, y:0.1, w:3, h:0.38, fontSize:9, color:TE, fontFace:'Calibri', align:'right' });
      return s;
    };

    // Cover
    const s1 = prs.addSlide();
    s1.background = { color: BG };
    s1.addShape(prs.ShapeType.rect, { x:0, y:2.4, w:13.33, h:0.04, fill:{color:TE} });
    s1.addText(data.company_name||'Company', { x:0.6, y:0.9, w:12, h:1.2, fontSize:36, bold:true, color:WH, fontFace:'Calibri' });
    s1.addText('Investment Profile — InvestIQ Terminal', { x:0.6, y:2.1, w:10, h:0.45, fontSize:15, color:TE, fontFace:'Calibri' });
    const v=data.valuation||{};
    s1.addText(`EV: ${v.optimal_ev_low||'—'}–${v.optimal_ev_high||'—'} ${v.currency||'PLN'} ${v.unit||'mln'}`,
      { x:0.6, y:2.9, w:8, h:0.4, fontSize:13, bold:true, color:AM, fontFace:'Calibri' });
    s1.addText(`Score: ${(data.investment_scoring||{}).total_score||'—'}/100 · ${(data.investment_scoring||{}).recommendation||'—'}`,
      { x:0.6, y:3.38, w:8, h:0.35, fontSize:10, color:MU, fontFace:'Calibri' });
    s1.addText(`${new Date().toLocaleDateString('pl-PL')} · InvestIQ Terminal v5.0 · Claude Haiku`,
      { x:0.6, y:7.0, w:12, h:0.25, fontSize:7.5, color:MU, fontFace:'Calibri' });

    // Overview
    const s2 = addSlide('Przeglad Spolki');
    [['Sektor',data.sector||'—'],['Siedziba',data.headquarters||'—'],['Zalozona',data.founded||'—'],
     ['IPO',data.ipo_year||'—'],['Pracownicy',data.employees||'—'],['Ticker',data.ticker||'Private']
    ].forEach(([k,val],i) => {
      const col=i<3?0:6.5, row=i%3;
      s2.addText(k, { x:col+0.4, y:0.85+row*0.5, w:2, h:0.32, fontSize:8, color:MU, fontFace:'Calibri' });
      s2.addText(String(val), { x:col+2.2, y:0.85+row*0.5, w:4, h:0.32, fontSize:9, bold:true, color:WH, fontFace:'Calibri' });
    });
    if (data.description) s2.addText(data.description, { x:0.4, y:2.6, w:12.5, h:1.5, fontSize:9, color:MU, fontFace:'Calibri', wrap:true });

    // Financials
    const s3 = addSlide('Wyniki Finansowe');
    const fin=data.financials||{}, fy=fin.years||[];
    if (fy.length) {
      s3.addTable([
        [{text:'Rok',options:{bold:true,color:TE}},{text:'Przychody',options:{bold:true,color:TE}},
         {text:'EBITDA',options:{bold:true,color:TE}},{text:'Marza',options:{bold:true,color:TE}},
         {text:'YoY',options:{bold:true,color:TE}},{text:'Est.',options:{bold:true,color:TE}}],
        ...fy.map(y=>[String(y.year),`${y.revenue||0} ${fin.unit||'mln'}`,
          `${y.ebitda||0} ${fin.unit||'mln'}`,`${y.ebitda_margin||0}%`,
          y.yoy_growth?`${y.yoy_growth}%`:'—',y.is_estimate?'E':'✓'])
      ], { x:0.4, y:0.75, w:12.5, colW:[1.2,2.4,2.4,1.8,1.6,0.9],
        border:{pt:0.5,color:'1a1f2e'}, fontFace:'Calibri', fontSize:9, rowH:0.42, color:WH, fill:{color:GR} });
    }

    // Football Field
    const s4 = addSlide('Wycena — Football Field');
    s4.addText(`EBITDA Base: ${v.ebitda_base||'—'} ${v.currency||'PLN'} ${v.unit||'mln'} (${v.ebitda_base_year||''})`,
      { x:0.4, y:0.7, w:9, h:0.3, fontSize:9, color:MU, fontFace:'Calibri' });
    s4.addText(`Optimal EV: ${v.optimal_ev_low||'—'}–${v.optimal_ev_high||'—'} | Base: ${v.optimal_ev_base||'—'} ${v.currency||'PLN'}`,
      { x:0.4, y:1.05, w:10, h:0.38, fontSize:12, bold:true, color:TE, fontFace:'Calibri' });
    (v.football_field||[]).forEach((m,i)=>{
      const y=1.6+i*0.82;
      s4.addText(m.method,{x:0.4,y,w:3.2,h:0.3,fontSize:9,color:WH,fontFace:'Calibri'});
      s4.addText(`${m.weight_pct}%`,{x:3.5,y,w:0.7,h:0.3,fontSize:9,color:MU,fontFace:'Calibri'});
      const et=m.ev_base>0?`${m.ev_low}–${m.ev_high} (base: ${m.ev_base})`:'N/D';
      s4.addText(et,{x:4.3,y,w:5.5,h:0.3,fontSize:9,color:m.ev_base>0?AM:MU,bold:m.ev_base>0,fontFace:'Calibri'});
      if(m.multiple_base) s4.addText(`${m.multiple_base.toFixed(1)}x`,{x:10,y,w:2.5,h:0.3,fontSize:8,color:MU,fontFace:'Calibri'});
    });

    // SWOT
    const s5 = addSlide('Analiza SWOT');
    const sw=data.swot||{};
    [['Mocne Strony',sw.strengths||[],'22c55e',0.3,0.7],
     ['Slabe Strony',sw.weaknesses||[],'ef4444',6.8,0.7],
     ['Szanse',sw.opportunities||[],'6366f1',0.3,4.0],
     ['Zagrozenia',sw.threats||[],'f59e0b',6.8,4.0]
    ].forEach(([lbl,its,col,x,y])=>{
      s5.addShape(prs.ShapeType.rect,{x,y,w:6.2,h:3.1,fill:{color:col,transparency:92},line:{color:col,pt:0.5}});
      s5.addText(lbl,{x:x+0.15,y:y+0.1,w:5.9,h:0.35,fontSize:10,bold:true,color:col,fontFace:'Calibri'});
      s5.addText((its||[]).slice(0,4).map(it=>`• ${it.text||it}`).join('\n'),
        {x:x+0.15,y:y+0.45,w:5.9,h:2.5,fontSize:8.5,color:MU,fontFace:'Calibri',wrap:true});
    });

    // Scoring
    const s6 = addSlide('Scoring Inwestycyjny');
    const sc=data.investment_scoring||{};
    s6.addText(String(sc.total_score||0),{x:0.4,y:0.7,w:1.8,h:1.3,fontSize:60,bold:true,color:TE,fontFace:'Calibri'});
    s6.addText('/100',{x:1.7,y:1.65,w:1.5,h:0.4,fontSize:15,color:MU,fontFace:'Calibri'});
    s6.addText(sc.recommendation||'—',{x:0.4,y:2.1,w:4,h:0.42,fontSize:12,bold:true,color:AM,fontFace:'Calibri'});
    [sc.financial_block,sc.operational_block,sc.market_block,sc.risk_block].filter(Boolean).forEach((b,i)=>{
      const bx=3.5+(i%2)*4.9, by=0.7+Math.floor(i/2)*2.6;
      s6.addText(`${b.label}: ${b.score}/${b.max}`,{x:bx,y:by,w:4.6,h:0.35,fontSize:9,bold:true,color:WH,fontFace:'Calibri'});
      (b.items||[]).slice(0,4).forEach((it,j)=>
        s6.addText(`${it.factor}: ${it.score}/${it.max} — ${it.comment||''}`,
          {x:bx,y:by+0.38+j*0.46,w:4.6,h:0.42,fontSize:7.5,color:MU,fontFace:'Calibri',wrap:true}));
    });

    // Acquirers
    const s7 = addSlide('Potencjalni Nabywcy');
    const acq=data.potential_acquirers||{};
    s7.addText('Strategiczni',{x:0.4,y:0.7,w:6,h:0.32,fontSize:10,bold:true,color:TE,fontFace:'Calibri'});
    (acq.strategic||[]).slice(0,3).forEach((a,i)=>{
      s7.addText(`T${a.tier||i+1}: ${a.name} [${a.fit_score||0}/100]`,{x:0.4,y:1.05+i*1.1,w:6,h:0.32,fontSize:9,bold:true,color:WH,fontFace:'Calibri'});
      s7.addText(a.rationale||'',{x:0.4,y:1.38+i*1.1,w:6,h:0.65,fontSize:8,color:MU,fontFace:'Calibri',wrap:true});
    });
    s7.addText('Finansowi (PE/VC)',{x:7.1,y:0.7,w:5.8,h:0.32,fontSize:10,bold:true,color:VI,fontFace:'Calibri'});
    (acq.financial||[]).slice(0,3).forEach((a,i)=>{
      s7.addText(`T${a.tier||i+1}: ${a.name} [${a.fit_score||0}/100]`,{x:7.1,y:1.05+i*1.1,w:5.8,h:0.32,fontSize:9,bold:true,color:WH,fontFace:'Calibri'});
      s7.addText(`${a.type||''} · ${a.aum_approx||''}\n${a.rationale||''}`,{x:7.1,y:1.38+i*1.1,w:5.8,h:0.65,fontSize:8,color:MU,fontFace:'Calibri',wrap:true});
    });

    // Competitors + Market
    const s8 = addSlide('Konkurencja i Rynek');
    (data.competitors||[]).slice(0,3).forEach((c,i)=>{
      const cy=0.75+i*1.2;
      s8.addText(`${i+1}. ${c.name}${c.ticker?' ('+c.ticker+')':''}`,{x:0.4,y:cy,w:8,h:0.32,fontSize:9,bold:true,color:WH,fontFace:'Calibri'});
      s8.addText(c.description||'',{x:0.4,y:cy+0.33,w:8,h:0.36,fontSize:8,color:MU,fontFace:'Calibri',wrap:true});
      s8.addText(`Przewaga: ${c.key_differentiator||'—'}`,{x:0.4,y:cy+0.7,w:8,h:0.28,fontSize:7.5,color:AM,fontFace:'Calibri'});
    });
    const md=data.market_data||{};
    if (md.market_name){
      s8.addShape(prs.ShapeType.rect,{x:8.9,y:0.7,w:4.1,h:6.2,fill:{color:GR},line:{color:VI,pt:0.5}});
      s8.addText('Rynek',{x:9.1,y:0.85,w:3.7,h:0.32,fontSize:10,bold:true,color:VI,fontFace:'Calibri'});
      s8.addText(md.market_name,{x:9.1,y:1.2,w:3.7,h:0.32,fontSize:8.5,color:WH,fontFace:'Calibri'});
      s8.addText(`${md.market_size_value||'—'} ${md.market_size_currency||''} ${md.market_size_unit||''} (${md.market_size_year||''})`,
        {x:9.1,y:1.6,w:3.7,h:0.32,fontSize:11,bold:true,color:TE,fontFace:'Calibri'});
      s8.addText(`CAGR: ${md.cagr_pct||'—'}% (${md.cagr_from_year||''}–${md.cagr_to_year||''})`,
        {x:9.1,y:2.0,w:3.7,h:0.32,fontSize:10,bold:true,color:AM,fontFace:'Calibri'});
      if(md.market_notes) s8.addText(md.market_notes,{x:9.1,y:2.42,w:3.7,h:1.4,fontSize:7.5,color:MU,fontFace:'Calibri',wrap:true});
    }

    const buf = await prs.write({ outputType: 'nodebuffer' });
    const fname = `${(data.company_name||'report').replace(/[^a-zA-Z0-9]/g,'_')}_InvestIQ.pptx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    res.setHeader('Content-Disposition', `attachment; filename="${fname}"`);
    res.send(buf);

  } catch (err) {
    console.error('PPTX error:', err.message);
    res.status(500).json({ success: false, error: 'Blad PPTX: ' + err.message });
  }
});

app.use((req, res) => res.status(404).json({ error: 'Endpoint nie istnieje' }));

app.listen(PORT, () => {
  console.log(`\n🚀 InvestIQ Terminal v5.0 — port ${PORT}`);
  console.log(`🤖 Model: ${MODEL}`);
  console.log(`🔑 Anthropic key: ${process.env.ANTHROPIC_API_KEY ? '✅ zaladowany' : '❌ BRAK'}`);
  console.log(`📊 PPTX: ${PptxGenJS ? '✅' : '⚠️  brak (npm install pptxgenjs)'}`);
  console.log(`\n💡 Aby uzyc tanszego modelu: MODEL=claude-haiku-4-5-20251001 (domyslny)`);
  console.log(`💡 Aby uzyc lepszego modelu: ustaw MODEL=claude-sonnet-4-20250514 w .env\n`);
});
