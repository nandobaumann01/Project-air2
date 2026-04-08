// /api/stocks.js — Vercel serverless function
// Proxies Yahoo Finance to avoid browser CORS restrictions.
// Returns current price + YTD % for all tracked tickers.

// Map from our internal ticker keys to Yahoo Finance symbols
const YAHOO_MAP = {
  "NYSE: HWM":    "HWM",
  "EPA: FII":     "FII.PA",
  "SIX: BOSN":    "BOSN.SW",
  "NYSE: SNA":    "SNA",
  "LON: DPLM":    "DPLM.L",
  "SIX: SFSN":    "SFSN.SW",
  "NYSE: HEI":    "HEI",
  "EPA: AIR":     "AIR.PA",
  "NYSE: BA":     "BA",
  "NYSE: ERJ":    "ERJ",
  "LON: MRO":     "MRO.L",
  "VIE: FACC":    "FACC.VI",
  "ETR: RHM":     "RHM.DE",
  "LON: BA.":     "BA.L",
  "NYSE: LMT":    "LMT",
  "STO: SAAB-B":  "SAAB-B.ST",
  "EPA: AM":      "AM.PA",
  "BIT: LDO":     "LDO.MI",
  "ETR: MTX":     "MTX.DE",
  "SGX: S63":     "S63.SI",
  "ETR: LHA":     "LHA.DE",
  "SGX: S59":     "S59.SI",
  "EPA: SAF":     "SAF.PA",
  "EPA: HO":      "HO.PA",
  "LON: SNR":     "SNR.L",
  "EPA: LAT":     "LAT.PA",
  "EPA: FGA":     "FGA.PA",
};

// Jan 1 2026 00:00 UTC in Unix seconds
const JAN1_2026 = 1735689600;

function formatPrice(price, currency) {
  if (price == null) return null;
  const sym = { USD: "$", EUR: "€", GBP: "p", CHF: "CHF ", SEK: "SEK ", SGD: "SGD " };
  const prefix = sym[currency] ?? (currency + " ");
  // GBX (pence) → convert to GBP
  if (currency === "GBp" || currency === "GBX") return `£${(price / 100).toFixed(2)}`;
  return `${prefix}${price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatYTD(pct) {
  if (pct == null) return null;
  return (pct >= 0 ? "+" : "") + pct.toFixed(1) + "%";
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const yahooSymbols = Object.values(YAHOO_MAP);
    const reverseMap   = Object.fromEntries(Object.entries(YAHOO_MAP).map(([k, v]) => [v, k]));

    // 1. Fetch current quotes (price, currency, daily change)
    const quoteUrl = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${yahooSymbols.join(",")}&fields=regularMarketPrice,currency,shortName`;
    const quoteRes = await fetch(quoteUrl, {
      headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json" },
    });
    const quoteJson = await quoteRes.json();
    const quotes    = quoteJson?.quoteResponse?.result ?? [];

    // 2. Fetch Jan-1-2026 prices for YTD calculation (batch chart calls in parallel)
    const ytdMap = {};
    await Promise.allSettled(
      yahooSymbols.map(async (sym) => {
        try {
          const url = `https://query1.finance.yahoo.com/v8/finance/chart/${sym}?period1=${JAN1_2026}&period2=${JAN1_2026 + 86400 * 5}&interval=1d`;
          const r   = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
          const j   = await r.json();
          const closes = j?.chart?.result?.[0]?.indicators?.quote?.[0]?.close;
          if (closes?.length) ytdMap[sym] = closes.find((c) => c != null);
        } catch {}
      })
    );

    // 3. Assemble result
    const result = {};
    for (const q of quotes) {
      const internalKey = reverseMap[q.symbol];
      if (!internalKey) continue;
      const currentPrice = q.regularMarketPrice;
      const currency     = q.currency;
      const jan1Price    = ytdMap[q.symbol];
      const ytdPct       = jan1Price ? ((currentPrice - jan1Price) / jan1Price) * 100 : null;
      result[internalKey] = {
        price:    formatPrice(currentPrice, currency),
        ytd:      formatYTD(ytdPct),
        currency,
        raw:      currentPrice,
        updatedAt: new Date().toISOString(),
      };
    }

    return res.status(200).json({ ok: true, data: result, fetchedAt: new Date().toISOString() });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message });
  }
}
