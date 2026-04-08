import { useState, useEffect, useCallback } from "react";

const storage = {
  get: (key) => { try { const v = localStorage.getItem(key); return v ? { value: v } : null; } catch { return null; } },
  set: (key, value) => { try { localStorage.setItem(key, value); } catch {} },
};

const PEERS = {
  "Fasteners / Tools / Distribution": [
    { name: "Howmet Aerospace",   ticker: "NYSE: HWM",   nextEarnings: "Q1 · May 6",        ir: "https://www.howmet.com/investors/" },
    { name: "LISI",               ticker: "EPA: FII",    nextEarnings: "H1 · Sep 2026",     ir: "https://www.lisi-group.com/en/investors/" },
    { name: "Bossard",            ticker: "SIX: BOSN",   nextEarnings: "H1 · Aug 2026",     ir: "https://www.bossard.com/global/en/investor-relations.html" },
    { name: "Snap-On",            ticker: "NYSE: SNA",   nextEarnings: "Q1 · Apr 17",       ir: "https://investor.snapon.com/" },
    { name: "Diploma PLC",        ticker: "LON: DPLM",   nextEarnings: "H1 · May 2026",     ir: "https://www.diplomaplc.com/investors/" },
    { name: "SFS Group",          ticker: "SIX: SFSN",   nextEarnings: "H1 · Aug 2026",     ir: "https://www.sfs.com/en/investors.html" },
    { name: "Heico",              ticker: "NYSE: HEI",   nextEarnings: "Q2 · Jun 2026",     ir: "https://investor.heico.com/" },
  ],
  "OEM": [
    { name: "Airbus",             ticker: "EPA: AIR",    nextEarnings: "Q1 · Apr 24",       ir: "https://www.airbus.com/en/investors" },
    { name: "Boeing",             ticker: "NYSE: BA",    nextEarnings: "Q1 · Apr 23",       ir: "https://investors.boeing.com/" },
    { name: "Embraer",            ticker: "NYSE: ERJ",   nextEarnings: "Q1 · May 2026",     ir: "https://ri.embraer.com.br/en/" },
    { name: "Melrose Industries", ticker: "LON: MRO",    nextEarnings: "H1 · Aug 2026",     ir: "https://www.melroseplc.net/investors/" },
    { name: "FACC",               ticker: "VIE: FACC",   nextEarnings: "FY · Jun 2026",     ir: "https://www.facc.com/en/investors" },
  ],
  "Defence": [
    { name: "Rheinmetall",        ticker: "ETR: RHM",    nextEarnings: "Q1 · May 8",        ir: "https://www.rheinmetall.com/en/investor-relations" },
    { name: "BAE Systems",        ticker: "LON: BA.",     nextEarnings: "IMS · May 2026",    ir: "https://investors.baesystems.com/" },
    { name: "Lockheed Martin",    ticker: "NYSE: LMT",   nextEarnings: "Q1 · Apr 22",       ir: "https://www.lockheedmartin.com/en-us/who-we-are/investor-relations.html" },
    { name: "SAAB",               ticker: "STO: SAAB-B", nextEarnings: "Q1 · Apr 25",       ir: "https://saabgroup.com/investor-relations/" },
    { name: "Dassault Aviation",  ticker: "EPA: AM",     nextEarnings: "H1 · Jul 2026",     ir: "https://www.dassault-aviation.com/en/group/investors/" },
    { name: "Leonardo",           ticker: "BIT: LDO",    nextEarnings: "Q1 · May 2026",     ir: "https://www.leonardocompany.com/en/investors" },
  ],
  "MRO": [
    { name: "MTU Aero Engines",   ticker: "ETR: MTX",    nextEarnings: "Q1 · May 2026",     ir: "https://www.mtu.de/investors/" },
    { name: "ST Engineering",     ticker: "SGX: S63",    nextEarnings: "Q1 · May 2026",     ir: "https://www.stengg.com/en/investors/" },
    { name: "Lufthansa",          ticker: "ETR: LHA",    nextEarnings: "Q1 · Apr 29",       ir: "https://investor-relations.lufthansagroup.com/" },
    { name: "SIA Engineering",    ticker: "SGX: S59",    nextEarnings: "FY · May 2026",     ir: "https://www.siaec.com.sg/investor-relations" },
  ],
  "Tier 1": [
    { name: "Safran",             ticker: "EPA: SAF",    nextEarnings: "Q1 rev · Apr 24",   ir: "https://www.safran-group.com/investors" },
    { name: "Thales",             ticker: "EPA: HO",     nextEarnings: "Q1 rev · Apr 2026", ir: "https://www.thalesgroup.com/en/investors" },
    { name: "Senior PLC",         ticker: "LON: SNR",    nextEarnings: "H1 · Aug 2026",     ir: "https://www.seniorplc.com/investors.aspx" },
    { name: "Latecoere",          ticker: "EPA: LAT",    nextEarnings: "FY · Apr 2026",     ir: "https://www.latecoere.aero/en/investors/" },
    { name: "Figeac Aero",        ticker: "EPA: FGA",    nextEarnings: "FY · Sep 2026",     ir: "https://www.figeac-aero.com/en/categorie/investor-relations" },
  ],
};

const SAMPLE_NEWS = {
  "NYSE: HWM": { highlights: [{ headline: "Q1 2026 earnings beat consensus", detail: "Revenue of $1.9B (+12% YoY) driven by strong fastener demand from commercial aero ramp. Raised FY26 guidance.", date: "2026-03-28", relevance: "high" }, { headline: "New long-term supply agreement with Airbus", detail: "Multi-year contract extension for Hi-Lok and Huck fasteners across A320/A350 programs.", date: "2026-03-15", relevance: "high" }, { headline: "Capacity expansion in Tucson facility", detail: "$120M investment to add new forging lines for aerospace fasteners. Expected online Q3 2027.", date: "2026-02-20", relevance: "medium" }], summary: "Strong momentum across aerospace fasteners with Huck brand demand particularly relevant to Hausmann." },
  "EPA: FII": { highlights: [{ headline: "FY2025 results: Aerospace division +18%", detail: "LISI Aerospace revenue reached EUR 1.2B. Fastener segment outperformed driven by narrowbody production ramp.", date: "2026-03-12", relevance: "high" }, { headline: "Acquisition of German specialty fastener maker", detail: "Bolt-on acquisition of a Bavarian titanium fastener specialist for EUR 45M.", date: "2026-02-28", relevance: "high" }, { headline: "New plant in India for aerospace fasteners", detail: "Greenfield investment near Bangalore. Operational by H2 2027.", date: "2026-01-18", relevance: "medium" }], summary: "LISI's aggressive fastener expansion mirrors Hausmann's growth market." },
  "SIX: BOSN": { highlights: [{ headline: "FY2025 revenue CHF 1.04B, +9% organic", detail: "Aerospace fastener distribution segment grew ahead of group average.", date: "2026-03-18", relevance: "high" }, { headline: "SmartBin IoT replenishment rolled out to 3 new sites", detail: "VMI system expanded at two aerospace Tier 1 facilities in Germany and one in France.", date: "2026-02-10", relevance: "high" }, { headline: "Dividend increased to CHF 6.50/share", detail: "Reflects continued cash generation. Net debt/EBITDA below 1x.", date: "2026-03-20", relevance: "low" }], summary: "Closest listed comp to Hausmann — fastener distribution with VMI/IoT overlay." },
  "NYSE: SNA": { highlights: [{ headline: "Q4 2025 Tools Group revenue +6%", detail: "Aerospace and aviation aftermarket tools demand outpacing automotive.", date: "2026-02-06", relevance: "medium" }, { headline: "New aerospace torque tool line launched", detail: "Dedicated aerospace-grade digital torque wrench range released.", date: "2026-01-22", relevance: "high" }, { headline: "Share buyback extended by $500M", detail: "Reflects strong FCF generation and confidence in tool demand outlook.", date: "2026-03-01", relevance: "low" }], summary: "Snap-On's aerospace tool demand is a useful proxy for MRO tooling spend." },
  "LON: DPLM": { highlights: [{ headline: "H1 FY2026 organic growth +11%, Clarendon outperforms", detail: "Clarendon aerospace fastener distribution delivered double-digit organic growth.", date: "2026-03-25", relevance: "high" }, { headline: "Peerless Aerospace integration complete", detail: "Cross-selling between Clarendon and Peerless customer bases underway.", date: "2026-02-14", relevance: "high" }, { headline: "Upgraded to Buy by Morgan Stanley and Berenberg", detail: "Aerospace distribution margin expansion cited as key catalyst.", date: "2026-03-10", relevance: "low" }], summary: "Diploma's Clarendon is the most direct listed comp to Hausmann." },
  "SIX: SFSN": { highlights: [{ headline: "FY2025 aerospace division revenue +14%", detail: "Precision fasteners for structural assemblies saw strong volumes from A320/A350 ramp.", date: "2026-03-06", relevance: "high" }, { headline: "Hoffmann Group distribution agreement extended to 2029", detail: "Aerospace tooling distribution covering DACH region. Direct overlap with Hausmann.", date: "2026-02-18", relevance: "high" }, { headline: "New precision fastener plant in Rorschach", detail: "CHF 80M investment in Swiss precision manufacturing.", date: "2026-01-28", relevance: "medium" }], summary: "SFS's Hoffmann distribution tie-up is a direct comp for Hausmann's German market." },
  "NYSE: HEI": { highlights: [{ headline: "Q1 FY2026 net sales +17%, Flight Support +19%", detail: "Aerospace tools and consumables business growing within Flight Support Group.", date: "2026-02-25", relevance: "medium" }, { headline: "Acquisition of European aerospace consumables distributor", detail: "EUR 95M acquisition of Netherlands-based aerospace consumables distributor.", date: "2026-03-15", relevance: "high" }, { headline: "Avionics repair contract with major European carrier", detail: "Multi-year contract. Growing European aftermarket exposure.", date: "2026-02-05", relevance: "low" }], summary: "Heico's European expansion into aerospace consumables is the most direct competitive signal for Hausmann." },
  "EPA: AIR": { highlights: [{ headline: "March deliveries: 68 aircraft", detail: "Q1 total 186 deliveries (+8% YoY). A320neo at rate 58/month, targeting 75 by mid-2027.", date: "2026-04-03", relevance: "high" }, { headline: "Rate 75 readiness review passed", detail: "A320 supply chain declared ready. Tooling demand at FALs increasing.", date: "2026-03-20", relevance: "high" }, { headline: "Iberia FAL expansion confirmed", detail: "Second A321 FAL in Seville to open 2028. Major tooling procurement expected.", date: "2026-03-05", relevance: "high" }], summary: "Airbus production ramp and Iberia FAL directly drive tooling demand for Hausmann's OEM customer base." },
  "NYSE: BA": { highlights: [{ headline: "737 MAX at 33/month, targeting 38", detail: "Steady recovery. Targeting 38/month by year-end pending FAA approval.", date: "2026-03-25", relevance: "medium" }, { headline: "777X certification delayed to H1 2027", detail: "Further delay reduces near-term widebody tooling demand uplift.", date: "2026-02-22", relevance: "low" }, { headline: "Defence backlog grows to $66B", detail: "Strong government orders offsetting commercial headwinds.", date: "2026-03-10", relevance: "low" }], summary: "Boeing recovery slower and more US-centric than Airbus — limited direct relevance for Hausmann." },
  "NYSE: ERJ": { highlights: [{ headline: "FY2025 deliveries: 206 aircraft, guidance raised", detail: "Record deliveries. FY2026 guidance of 210-220 units.", date: "2026-03-05", relevance: "medium" }, { headline: "New MRO centre in Portugal with TAP", detail: "Dedicated E2 MRO facility in Lisbon. Tooling procurement from H2 2026.", date: "2026-01-30", relevance: "medium" }, { headline: "Eve Air Mobility eVTOL assembly started", detail: "First production-intent aircraft underway.", date: "2026-02-20", relevance: "low" }], summary: "Embraer's European MRO expansion is a secondary demand signal." },
  "LON: MRO": { highlights: [{ headline: "GKN Aerospace FY2025 revenue +22% to GBP 4.1B", detail: "Strong growth across aerostructures, engine systems, and additive manufacturing.", date: "2026-03-12", relevance: "high" }, { headline: "Wing programme awarded for next-gen narrowbody", detail: "Significant tooling investment planned for the programme.", date: "2026-02-25", relevance: "high" }, { headline: "Powder metallurgy plant expansion in Birmingham", detail: "GBP 150M investment increasing precision tooling demand.", date: "2026-01-15", relevance: "medium" }], summary: "Melrose/GKN is a major Tier 1 aerostructures player with growing tooling procurement." },
  "VIE: FACC": { highlights: [{ headline: "FY2025 revenue EUR 895M, +13% YoY", detail: "Strong demand for nacelles and thrust reversers. A320neo and A220 driving volume.", date: "2026-03-20", relevance: "medium" }, { headline: "Airbus supply agreement extended to 2032", detail: "Multi-program contract covering A320/A321 nacelles.", date: "2026-01-28", relevance: "high" }, { headline: "New composite plant in Ried — EUR 60M", detail: "CFRP manufacturing expansion increases specialised tooling demand.", date: "2026-02-10", relevance: "medium" }], summary: "FACC's composites growth signals sustained aerostructure demand in Central Europe." },
  "ETR: RHM": { highlights: [{ headline: "Record order backlog of EUR 55B", detail: "European rearmament driving unprecedented demand. Revenue guidance raised to EUR 12B.", date: "2026-03-30", relevance: "medium" }, { headline: "Eurofighter upgrade contract EUR 1.2B", detail: "Radar and avionics upgrades on German/Spanish fleet. Multi-year MRO tooling implications.", date: "2026-02-10", relevance: "high" }, { headline: "New munitions factory in Lithuania", detail: "EUR 500M investment as part of European defence industrial ramp.", date: "2026-03-15", relevance: "low" }], summary: "European defence ramp drives increased MRO tooling demand at military air bases." },
  "LON: BA.": { highlights: [{ headline: "FY2025 order intake GBP 37.7B, backlog GBP 78B", detail: "Typhoon and F-35 support contracts extended.", date: "2026-02-20", relevance: "medium" }, { headline: "Typhoon sustainment contract from Saudi Arabia", detail: "Multi-year MRO contract covering tooling, consumables, and technical support.", date: "2026-03-08", relevance: "high" }, { headline: "US Army SHORAD contract won", detail: "Diversified revenue reduces reliance on European budgets.", date: "2026-01-22", relevance: "low" }], summary: "BAE's Typhoon and F-35 sustainment drive long-cycle MRO tooling procurement." },
  "NYSE: LMT": { highlights: [{ headline: "Q4 2025 revenue $18.7B, F-35 on track", detail: "147 F-35 deliveries in 2025. Sustainment revenues growing.", date: "2026-01-28", relevance: "low" }, { headline: "Sikorsky CH-53K selected by Germany", detail: "MRO and tooling procurement tied to European-based aircraft.", date: "2026-02-15", relevance: "medium" }, { headline: "Space segment cost overruns", detail: "Non-core relative to aerospace MRO tooling market.", date: "2026-03-05", relevance: "low" }], summary: "Lockheed's European fleet growth creates secondary MRO tooling demand." },
  "STO: SAAB-B": { highlights: [{ headline: "FY2025 order intake SEK 97B, +38% YoY", detail: "European rearmament driving record bookings. Backlog covers 4+ years.", date: "2026-02-14", relevance: "medium" }, { headline: "Gripen E production rate increasing", detail: "Expanded tooling capacity required for accelerated deliveries.", date: "2026-03-01", relevance: "high" }, { headline: "New EW R&D centre in Järfälla", detail: "SEK 2B investment. Increases precision calibration tooling demand.", date: "2026-01-20", relevance: "medium" }], summary: "SAAB's production ramp signals increasing MRO tooling demand at Scandinavian military facilities." },
  "EPA: AM": { highlights: [{ headline: "FY2025 Rafale deliveries: 42 aircraft — record", detail: "Record export deliveries. Production rate increase to 4/month planned for 2027.", date: "2026-03-10", relevance: "medium" }, { headline: "Rafale F5 standard confirmed — EUR 5B MoD contract", detail: "Long-duration support contracts embedded.", date: "2026-02-18", relevance: "medium" }, { headline: "Falcon 10X first delivery H2 2026", detail: "Multiple European Tier 2 aerostructure suppliers involved.", date: "2026-01-25", relevance: "low" }], summary: "Dassault's Rafale ramp creates MRO tooling demand at French military and export bases." },
  "BIT: LDO": { highlights: [{ headline: "FY2025 revenues EUR 17.8B, +11%", detail: "Helicopters, electronics, and cybersecurity all grew double-digit. Backlog EUR 43B.", date: "2026-03-14", relevance: "medium" }, { headline: "AW249 enters Italian Army service", detail: "Multi-decade sustainment programme. MRO tooling contracts embedded.", date: "2026-02-28", relevance: "high" }, { headline: "JV with Airbus on European Medium Helicopter", detail: "Combined MRO tooling procurement expected.", date: "2026-01-30", relevance: "high" }], summary: "Leonardo's helicopter programmes drive MRO tooling demand across European military bases." },
  "ETR: MTX": { highlights: [{ headline: "GTF MRO capacity doubled at Hannover", detail: "New shop to handle 300+ engines/year by 2028. Direct tooling procurement cycle.", date: "2026-03-22", relevance: "high" }, { headline: "FY2025 revenue +15% to EUR 7.8B", detail: "MRO segment drove growth. Order backlog at all-time high EUR 27B.", date: "2026-02-28", relevance: "medium" }, { headline: "New MRO JV in Poland with LOT", detail: "Central European engine overhaul hub — new tooling procurement market.", date: "2026-02-05", relevance: "high" }], summary: "MTU's MRO expansion in Germany and Poland are direct addressable markets for Hausmann." },
  "SGX: S63": { highlights: [{ headline: "FY2025 Aerospace MRO +17%", detail: "Commercial aircraft MRO demand robust. Tooling and consumables procurement expanding.", date: "2026-02-26", relevance: "medium" }, { headline: "New A320neo MRO centre in Toulouse", detail: "European footprint expansion. Adds to Hausmann's potential customer base.", date: "2026-03-12", relevance: "high" }, { headline: "EUR 180M defence electronics contract", detail: "Aerospace electronics MRO growing alongside defence work.", date: "2026-01-18", relevance: "low" }], summary: "ST Engineering's Toulouse MRO expansion adds a European customer for tooling distribution." },
  "ETR: LHA": { highlights: [{ headline: "Lufthansa Technik revenue EUR 5.2B, +18%", detail: "New long-term contracts with Ryanair and Turkish Airlines. Heavy tooling maintenance cycle.", date: "2026-03-07", relevance: "high" }, { headline: "Hamburg MRO campus expansion EUR 300M", detail: "New widebody hangar and component overhaul centre. Tooling procurement underway.", date: "2026-02-22", relevance: "high" }, { headline: "Group Q1 impacted by fuel costs", detail: "Technik division unaffected — structural demand for MRO services remains strong.", date: "2026-04-01", relevance: "low" }], summary: "Lufthansa Technik's Hamburg expansion is one of the largest near-term MRO tooling opportunities for Hausmann." },
  "SGX: S59": { highlights: [{ headline: "H1 FY2026 revenue SGD 612M, +9%", detail: "Line maintenance and engine overhaul led growth. Changi utilisation at 94%.", date: "2026-02-14", relevance: "low" }, { headline: "A350 heavy maintenance approval obtained", detail: "Dedicated tooling kit procurement of ~SGD 15M planned.", date: "2026-03-01", relevance: "medium" }, { headline: "Trent XWB overhaul JV with Rolls-Royce", detail: "First engine intake expected 2027.", date: "2026-01-25", relevance: "low" }], summary: "SIA Engineering is APAC-focused; useful MRO market size and pricing benchmark." },
  "EPA: SAF": { highlights: [{ headline: "LEAP engine delivery target raised to 2,200", detail: "Supply chain stabilising. Increased tooling requirements at CFM assembly sites.", date: "2026-03-18", relevance: "high" }, { headline: "Landing gear MRO network expansion", detail: "New facility in Singapore and expansion in Molsheim, France.", date: "2026-02-25", relevance: "high" }, { headline: "Cabin division retained after strategic review", detail: "Investment in cabin tooling and assembly equipment continues.", date: "2026-01-30", relevance: "low" }], summary: "Safran's engine ramp and MRO expansion create direct tooling demand in Hausmann's home geography." },
  "EPA: HO": { highlights: [{ headline: "FY2025 order intake EUR 31B, backlog EUR 52B", detail: "Defence and Aerospace both grew double-digit.", date: "2026-02-26", relevance: "medium" }, { headline: "FlytX avionics wins 3 new European airline customers", detail: "MRO tooling programmes attached to each contract.", date: "2026-03-18", relevance: "high" }, { headline: "EUR 400M R&D in quantum sensing for defence", detail: "Long-term technology bet; near-term impact limited.", date: "2026-01-20", relevance: "low" }], summary: "Thales' avionics growth drives MRO tooling demand across European airline and military facilities." },
  "LON: SNR": { highlights: [{ headline: "FY2025 revenue GBP 1.06B, Aerospace +16%", detail: "Fluid systems, actuation, and aerostructure divisions all grew.", date: "2026-03-06", relevance: "high" }, { headline: "New A220 wing component contract with Airbus", detail: "Assembly and tooling investment of GBP 25M planned.", date: "2026-02-12", relevance: "high" }, { headline: "Non-core US industrial business divested for GBP 85M", detail: "Confirms pure-play aerospace positioning.", date: "2026-01-28", relevance: "medium" }], summary: "Senior PLC is a pure-play European aerospace Tier 1 with growing precision tooling demand." },
  "EPA: LAT": { highlights: [{ headline: "FY2025 revenue EUR 416M, +8% — turnaround on track", detail: "EBITDA margin improved to 9.2% from 6.8%.", date: "2026-03-25", relevance: "medium" }, { headline: "New fuselage panel contract for A320 family", detail: "Tooling investment of EUR 18M underway.", date: "2026-02-08", relevance: "high" }, { headline: "Wiring harness business sold to Safran for EUR 105M", detail: "Allows focus on aerostructures.", date: "2026-01-14", relevance: "medium" }], summary: "Latecoere's aerostructure recovery and Airbus fuselage ramp are indirect demand signals." },
  "EPA: FGA": { highlights: [{ headline: "H1 FY2025/26 revenue EUR 218M, +11%", detail: "Structural component volumes increasing with A320 and A350 ramp.", date: "2026-02-18", relevance: "high" }, { headline: "New titanium machining centre — EUR 30M", detail: "5-axis titanium machining. Requires high-spec cutting tools — direct category for Hausmann.", date: "2026-03-04", relevance: "high" }, { headline: "Debt covenant waiver obtained", detail: "Leverage remains elevated post-COVID.", date: "2026-01-30", relevance: "low" }], summary: "Figeac Aero's titanium machining expansion signals cutting tool demand in French aerospace." },
};

const CAT_COLORS = {
  "Fasteners / Tools / Distribution": "#D97706",
  "OEM":     "#2563EB",
  "Defence": "#DC2626",
  "MRO":     "#16A34A",
  "Tier 1":  "#7C3AED",
};
const CAT_ICONS = {
  "Fasteners / Tools / Distribution": "⚙️",
  "OEM": "✈️", "Defence": "🛡️", "MRO": "🔧", "Tier 1": "🏭",
};

const STALE_DAYS = 7;
const STOCK_STALE_HOURS = 24;
function isStale(ts) { return !ts || (Date.now() - new Date(ts).getTime()) > STALE_DAYS * 86400000; }
function isStockStale(ts) { return !ts || (Date.now() - new Date(ts).getTime()) > STOCK_STALE_HOURS * 3600000; }

async function apiFetch(prompt, maxTokens = 1000) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: maxTokens,
      tools: [{ type: "web_search_20250305", name: "web_search" }],
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  const text = data.content?.map((b) => b.type === "text" ? b.text : "").join("") || "";
  return text.replace(/```json|```/g, "").trim();
}

// Fetches all 27 stock prices + YTD from Yahoo Finance via Vercel serverless proxy
async function fetchAllStocks() {
  const res = await fetch("/api/stocks");
  if (!res.ok) throw new Error(`Stocks API error: ${res.status}`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Unknown error");
  return json.data;
}

async function fetchNewsForCompany(company) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const text = await apiFetch(
        `Aerospace analyst for Hausmann Aero (German aerospace tools & consumables distributor).\n\nSearch for latest IR news and next earnings date for: ${company.name} (${company.ticker}).\n\nFocus: earnings, guidance, M&A, order wins, production rate changes, MRO/tooling relevance.\n\nRespond ONLY in valid JSON:\n{"highlights":[{"headline":"...","detail":"...","date":"YYYY-MM-DD or null","relevance":"high|medium|low"}],"summary":"One sentence takeaway","nextEarnings":"Q1 · May 8, 2026 or null"}\n\n3-5 highlights, most recent first. Mark "high" if directly relevant to aerospace tooling/fastener distribution.`
      );
      const parsed = JSON.parse(text);
      if (!parsed.highlights) throw new Error("bad shape");
      return parsed;
    } catch {
      if (attempt < 2) await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw new Error("failed after retries");
}

function daysAgo(iso) {
  if (!iso) return null;
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (d === 0) return "today"; if (d === 1) return "1d ago"; return `${d}d ago`;
}

const REL_DOT = { high: "#D97706", medium: "#2563EB", low: "#9CA3AF" };
const REL_BG  = { high: "#FEF3C7", medium: "#DBEAFE", low: "#F3F4F6" };
const REL_TXT = { high: "#92400E", medium: "#1E40AF", low: "#6B7280" };

export default function App() {
  const [stockData, setStockData]           = useState({});
  const [newsData, setNewsData]             = useState(SAMPLE_NEWS);
  const [loadingStock, setLoadingStock]     = useState(false);
  const [loadingNews, setLoadingNews]       = useState({});
  const [stockStatus, setStockStatus]       = useState("");
  const [newsProgress, setNewsProgress]     = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [expanded, setExpanded]             = useState(null);
  const [refreshingAll, setRefreshingAll]   = useState(false);

  const saveCache = useCallback((sd, nd) => {
    storage.set("air-stocks-v1", JSON.stringify(sd));
    storage.set("air-news-v1", JSON.stringify(nd));
  }, []);

  const runStockFetch = useCallback(async () => {
    setLoadingStock(true);
    setStockStatus("Fetching from Yahoo Finance…");
    try {
      const map = await fetchAllStocks();
      const ts  = new Date().toISOString();
      const next = { ...map, __fetchedAt__: ts };
      setStockData(next);
      setStockStatus(`✓ ${Object.keys(map).length} prices via Yahoo Finance`);
      storage.set("air-stocks-v1", JSON.stringify(next));
    } catch (e) {
      setStockStatus(`⚠ Stock fetch failed: ${e.message}`);
    }
    setLoadingStock(false);
  }, []);

  // Startup: load caches, then auto-refresh stale data
  useEffect(() => {
    (async () => {
      let sd = {}, nd = { ...SAMPLE_NEWS };
      try { const r = storage.get("air-stocks-v1"); if (r?.value) sd = JSON.parse(r.value); } catch {}
      try { const r = storage.get("air-news-v1");   if (r?.value) nd = { ...SAMPLE_NEWS, ...JSON.parse(r.value) }; } catch {}
      setStockData(sd);
      setNewsData(nd);

      if (isStockStale(sd.__fetchedAt__)) await runStockFetch();
      else setStockStatus(`✓ Prices cached (${daysAgo(sd.__fetchedAt__)})`);

      const all = Object.values(PEERS).flat();
      const stale = all.filter((c) => isStale(nd[c.ticker]?.fetchedAt));
      if (!stale.length) return;
      let done = 0;
      setNewsProgress(`0 / ${stale.length}`);
      for (const co of stale) {
        setLoadingNews((p) => ({ ...p, [co.ticker]: true }));
        try {
          const result = await fetchNewsForCompany(co);
          setNewsData((prev) => {
            const next = { ...prev, [co.ticker]: { ...result, fetchedAt: new Date().toISOString() } };
            storage.set("air-news-v1", JSON.stringify(next));
            return next;
          });
        } catch {}
        setLoadingNews((p) => ({ ...p, [co.ticker]: false }));
        done++;
        setNewsProgress(done < stale.length ? `${done} / ${stale.length}` : null);
        await new Promise((r) => setTimeout(r, 1200));
      }
    })();
  }, [runStockFetch]);

  const refreshAll = useCallback(async () => {
    setRefreshingAll(true);
    await runStockFetch();
    for (const co of Object.values(PEERS).flat()) {
      setLoadingNews((p) => ({ ...p, [co.ticker]: true }));
      try {
        const result = await fetchNewsForCompany(co);
        setNewsData((prev) => {
          const next = { ...prev, [co.ticker]: { ...result, fetchedAt: new Date().toISOString() } };
          storage.set("air-news-v1", JSON.stringify(next));
          return next;
        });
      } catch {}
      setLoadingNews((p) => ({ ...p, [co.ticker]: false }));
      await new Promise((r) => setTimeout(r, 1200));
    }
    setRefreshingAll(false);
  }, [runStockFetch]);

  const categories = Object.keys(PEERS);
  const filtered   = activeCategory ? [activeCategory] : categories;
  const total      = Object.values(PEERS).flat().length;
  const liveStocks = Object.keys(stockData).filter((k) => k !== "__fetchedAt__").length;
  const anyLoading = loadingStock || newsProgress !== null;

  const mono = { fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px" };
  const C = { border: "#E5E7EB", bg: "#FFFFFF", bgPage: "#F9FAFB", bgSection: "#F3F4F6", text: "#111827", muted: "#6B7280", faint: "#9CA3AF" };

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", background: C.bgPage, minHeight: "100vh", color: C.text }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.35} }
        * { box-sizing: border-box; }
        button:hover { opacity: .85; }
      `}</style>

      {/* ── Top bar ── */}
      <div style={{ background: C.bg, borderBottom: `1px solid ${C.border}`, padding: "16px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
              <span style={{ ...mono, fontWeight: 600, color: "#D97706", letterSpacing: "1.5px", textTransform: "uppercase" }}>Amboro Capital</span>
              <span style={{ ...mono, color: C.faint }}>·</span>
              <span style={{ ...mono, color: C.muted, textTransform: "uppercase", letterSpacing: "1px" }}>Project Air</span>
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 600, margin: 0, letterSpacing: "-.3px" }}>Peer News Tracker</h1>
          </div>
          <div style={{ display: "flex", gap: 12, ...mono, color: C.muted, fontSize: 11 }}>
            <span>{total} companies</span>
            <span style={{ color: liveStocks > 0 ? "#16A34A" : C.faint }}>{liveStocks} prices live</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {/* status */}
          {stockStatus && (
            <span style={{ ...mono, fontSize: 10, color: stockStatus.startsWith("✓") ? "#16A34A" : stockStatus.startsWith("⚠") ? "#DC2626" : "#2563EB", animation: loadingStock ? "pulse 1.2s infinite" : "none" }}>
              {stockStatus}
            </span>
          )}
          <button onClick={runStockFetch} disabled={loadingStock || refreshingAll} style={{ ...mono, padding: "6px 12px", background: "transparent", border: `1px solid ${C.border}`, borderRadius: 6, cursor: "pointer", color: loadingStock ? C.faint : "#2563EB" }}>
            {loadingStock ? "···" : "↻ Prices"}
          </button>
          <button onClick={refreshAll} disabled={refreshingAll || loadingStock} style={{ ...mono, fontWeight: 600, padding: "6px 14px", background: refreshingAll ? C.bgSection : "#111827", border: "none", color: refreshingAll ? C.faint : "#fff", borderRadius: 6, cursor: refreshingAll ? "default" : "pointer" }}>
            {refreshingAll ? "Refreshing…" : "↻ Refresh All"}
          </button>
        </div>
      </div>

      {/* ── Progress banner ── */}
      {anyLoading && (
        <div style={{ background: "#EFF6FF", borderBottom: "1px solid #BFDBFE", padding: "7px 32px", display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#2563EB", animation: "pulse 1.2s infinite" }} />
          <span style={{ ...mono, color: "#1D4ED8" }}>
            {loadingStock ? "Fetching live prices from Yahoo Finance…" : `Fetching news — ${newsProgress} companies updated`}
          </span>
        </div>
      )}

      {/* ── Category filter ── */}
      <div style={{ padding: "12px 32px", display: "flex", gap: 6, flexWrap: "wrap", borderBottom: `1px solid ${C.border}`, background: C.bg }}>
        {[null, ...categories].map((cat) => {
          const active = activeCategory === cat;
          const color  = cat ? CAT_COLORS[cat] : "#374151";
          return (
            <button key={cat || "all"} onClick={() => setActiveCategory(active && cat ? null : cat)}
              style={{ fontSize: 11, padding: "4px 12px", background: active ? color + "15" : "transparent", border: `1px solid ${active ? color + "60" : C.border}`, color: active ? color : C.muted, borderRadius: 20, cursor: "pointer", fontWeight: active ? 600 : 400 }}>
              {cat ? `${CAT_ICONS[cat]} ${cat} (${PEERS[cat].length})` : `All (${total})`}
            </button>
          );
        })}
      </div>

      {/* ── Table ── */}
      <div style={{ padding: "24px 32px" }}>
        {filtered.map((cat) => {
          const catColor = CAT_COLORS[cat];
          return (
            <div key={cat} style={{ marginBottom: 32 }}>

              {/* Section header */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ width: 3, height: 16, background: catColor, borderRadius: 2 }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: catColor, letterSpacing: "1px", textTransform: "uppercase" }}>{cat}</span>
              </div>

              {/* Table card */}
              <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: 10, overflow: "hidden" }}>

                {/* Column headers */}
                <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 0, borderBottom: `1px solid ${C.border}`, background: C.bgSection, padding: "8px 16px" }}>
                  {["Company", "Share Price · YTD", "Next Report", "IR", ""].map((h, i) => (
                    <div key={i} style={{ ...mono, fontSize: 10, fontWeight: 600, color: C.muted, textTransform: "uppercase", letterSpacing: ".8px", textAlign: i === 3 ? "right" : "left" }}>{h}</div>
                  ))}
                </div>

                {/* Rows */}
                {PEERS[cat].map((company, idx) => {
                  const key       = company.ticker;
                  const stock     = stockData[key];
                  const news      = newsData[key];
                  const isExp     = expanded === key;
                  const isNewsLoading = loadingNews[key];
                  const hasHighRel = news?.highlights?.some((h) => h.relevance === "high");
                  const earnings  = news?.nextEarnings || company.nextEarnings;
                  const isLast    = idx === PEERS[cat].length - 1;
                  const ytdPos    = stock?.ytd?.startsWith("+");
                  const ytdNeg    = stock?.ytd?.startsWith("-");

                  return (
                    <div key={key}>
                      {/* Main row */}
                      <div
                        onClick={() => setExpanded(isExp ? null : key)}
                        style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 0, padding: "12px 16px", borderBottom: (isExp || !isLast) ? `1px solid ${C.border}` : "none", cursor: "pointer", background: isExp ? "#F0F9FF" : "transparent", transition: "background .12s" }}
                        onMouseEnter={(e) => { if (!isExp) e.currentTarget.style.background = C.bgPage; }}
                        onMouseLeave={(e) => { if (!isExp) e.currentTarget.style.background = "transparent"; }}
                      >
                        {/* Col 1: Company */}
                        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span style={{ fontSize: 13, fontWeight: 500 }}>{company.name}</span>
                            </div>
                            <div style={{ ...mono, fontSize: 10, color: C.faint, marginTop: 2 }}>{key}</div>
                          </div>
                        </div>

                        {/* Col 2: Price + YTD */}
                        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 2 }}>
                          {loadingStock && !stock?.price ? (
                            <span style={{ ...mono, fontSize: 11, color: "#93C5FD", animation: "pulse 1.2s infinite" }}>loading…</span>
                          ) : stock?.price ? (
                            <>
                              <span style={{ ...mono, fontSize: 12, fontWeight: 600, color: C.text }}>{stock.price}</span>
                              {stock.ytd && (
                                <span style={{ ...mono, fontSize: 10, fontWeight: 600, color: ytdPos ? "#16A34A" : ytdNeg ? "#DC2626" : C.muted }}>
                                  {stock.ytd} YTD
                                </span>
                              )}
                            </>
                          ) : (
                            <span style={{ ...mono, fontSize: 10, color: C.faint }}>—</span>
                          )}
                        </div>

                        {/* Col 3: Next report */}
                        <div style={{ display: "flex", alignItems: "center" }}>
                          {earnings ? (
                            <span style={{ ...mono, fontSize: 11, color: "#374151" }}>📅 {earnings}</span>
                          ) : (
                            <span style={{ ...mono, fontSize: 10, color: C.faint }}>—</span>
                          )}
                        </div>

                        {/* Col 4: IR link */}
                        <div style={{ display: "flex", alignItems: "center" }}>
                          {company.ir ? (
                            <a href={company.ir} target="_blank" rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: "#2563EB", textDecoration: "none", padding: "4px 10px", border: "1px solid #BFDBFE", borderRadius: 6, background: "#EFF6FF", whiteSpace: "nowrap" }}>
                              IR ↗
                            </a>
                          ) : <span style={{ color: "#D1D5DB", fontSize: 10 }}>—</span>}
                        </div>

                        {/* Col 5: Expand button */}
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {isNewsLoading && <span style={{ ...mono, fontSize: 10, color: "#93C5FD", animation: "pulse 1.2s infinite" }}>···</span>}
                          {news?.fetchedAt && !isNewsLoading && <span style={{ ...mono, fontSize: 10, color: C.faint }}>{daysAgo(news.fetchedAt)}</span>}
                          <button
                            onClick={(e) => { e.stopPropagation(); }}
                            style={{ ...mono, fontSize: 10, padding: "4px 10px", background: isExp ? "#E0F2FE" : C.bgSection, border: `1px solid ${isExp ? "#BAE6FD" : C.border}`, color: isExp ? "#0369A1" : C.muted, borderRadius: 6, cursor: "pointer", userSelect: "none", transform: isExp ? "rotate(180deg)" : "none", transition: "transform .18s" }}>
                            ▾
                          </button>
                        </div>
                      </div>

                      {/* Expanded news panel */}
                      {isExp && (
                        <div style={{ padding: "16px 20px 20px 20px", borderBottom: !isLast ? `1px solid ${C.border}` : "none", background: "#F0F9FF" }}>
                          {/* Summary */}
                          {news?.summary && (
                            <div style={{ padding: "10px 14px", background: C.bg, border: `1px solid #BFDBFE`, borderLeft: `3px solid ${catColor}`, borderRadius: 6, marginBottom: 14 }}>
                              <p style={{ fontSize: 12, color: "#374151", margin: 0, lineHeight: 1.6, fontStyle: "italic" }}>{news.summary}</p>
                            </div>
                          )}

                          {/* Highlights */}
                          {news?.highlights?.map((h, i) => (
                            <div key={i} style={{ display: "flex", gap: 10, padding: "9px 0", borderTop: i > 0 ? `1px solid ${C.border}` : "none" }}>
                              <div style={{ width: 8, height: 8, borderRadius: "50%", marginTop: 5, flexShrink: 0, background: REL_DOT[h.relevance] || C.faint }} />
                              <div style={{ flex: 1 }}>
                                <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap", marginBottom: 3 }}>
                                  <span style={{ fontSize: 13, fontWeight: 500, color: C.text }}>{h.headline}</span>
                                  {h.date && <span style={{ ...mono, fontSize: 10, color: C.faint }}>{h.date}</span>}
                                  <span style={{ ...mono, fontSize: 9, padding: "1px 6px", borderRadius: 3, letterSpacing: ".5px", background: REL_BG[h.relevance], color: REL_TXT[h.relevance] }}>{h.relevance}</span>
                                </div>
                                <p style={{ fontSize: 12, color: C.muted, margin: 0, lineHeight: 1.55 }}>{h.detail}</p>
                              </div>
                            </div>
                          ))}

                          {!news?.highlights && (
                            <p style={{ ...mono, fontSize: 11, color: C.faint, margin: 0 }}>No news yet — refreshing in background…</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
