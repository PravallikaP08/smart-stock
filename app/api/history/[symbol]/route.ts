export const dynamic = "force-dynamic"

type Row = { date: string; close: number | null }

function normalizeArrayJson(json: any): Row[] | null {
  if (!Array.isArray(json)) return null
  // Try to coerce common shapes: {date, close} or {Date, Close} or {datetime, close}
  const out: Row[] = []
  for (const it of json) {
    if (it == null || typeof it !== "object") continue
    const d =
      it.date ||
      it.Date ||
      it.datetime ||
      it.timestamp ||
      (typeof it.time === "number" ? new Date(it.time * 1000).toISOString() : undefined)
    const c = it.close ?? it.Close ?? it.adjclose ?? it.AdjClose ?? it.c
    if (d && (typeof c === "number" || c === null)) {
      out.push({ date: typeof d === "string" ? d : new Date(d).toISOString(), close: c ?? null })
    }
  }
  return out.length ? out : null
}

async function fetchYahoo(symbol: string): Promise<Row[]> {
  const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol,
  )}?interval=1d&range=2y`
  const res = await fetch(yahooUrl, { headers: { Accept: "application/json" }, cache: "no-store" })
  const data = await res.json().catch(() => null as any)
  const result = data?.chart?.result?.[0]
  const ts: number[] | undefined = result?.timestamp
  const close: Array<number | null> | undefined = result?.indicators?.quote?.[0]?.close
  if (!Array.isArray(ts) || !Array.isArray(close)) return []
  const out: Row[] = []
  for (let i = 0; i < ts.length; i++) {
    const t = ts[i]
    const c = close[i]
    if (t == null) continue
    out.push({ date: new Date(t * 1000).toISOString(), close: typeof c === "number" ? c : null })
  }
  return out
}

export async function GET(_req: Request, { params }: { params: { symbol: string } }) {
  const base = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000"
  const upstream = `${base.replace(/\/$/, "")}/history/${encodeURIComponent(params.symbol)}?period=2y&interval=1d`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    
    // Attempt backend first
    const res = await fetch(upstream, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    })
    const text = await res.text().catch(() => "")
    clearTimeout(timeout)

    if (res.ok) {
      // Try to parse JSON and normalize arrays
      let normalized: Row[] | null = null
      try {
        const json = JSON.parse(text)
        // 1) If backend already returns an array we can use, normalize it
        normalized = normalizeArrayJson(json)
        // 2) If backend returns an object with a known array field, try those too
        if (!normalized && Array.isArray(json?.data)) normalized = normalizeArrayJson(json.data)
        if (!normalized && Array.isArray(json?.prices)) normalized = normalizeArrayJson(json.prices)
      } catch {
        // ignore; will fallback
      }

      if (normalized && normalized.length) {
        return new Response(JSON.stringify(normalized), {
          status: 200,
          headers: { "content-type": "application/json", "x-data-source": "backend" },
        })
      }
      // Backend responded but not in the expected JSON format → fallback to Yahoo
    }

    // If backend failed or returned non-JSON, fallback to Yahoo Finance
    const yahooRows = await fetchYahoo(params.symbol)
    if (yahooRows.length) {
      return new Response(JSON.stringify(yahooRows), {
        status: 200,
        headers: { "content-type": "application/json", "x-data-source": "yahoo" },
      })
    }

    // Neither backend nor Yahoo produced data
    return new Response(
      JSON.stringify({
        error: "No data available from backend or Yahoo",
        upstream,
      }),
      { status: 502, headers: { "content-type": "application/json" } },
    )
  } catch (err: any) {
    clearTimeout(timeout)
    const isAbort = err?.name === "AbortError"
    // On network/timeout errors, still try Yahoo as a last resort
    try {
      const yahooRows = await fetchYahoo(params.symbol)
      if (yahooRows.length) {
        return new Response(JSON.stringify(yahooRows), {
          status: 200,
          headers: { "content-type": "application/json", "x-data-source": "yahoo" },
        })
      }
    } catch {}
    return new Response(
      JSON.stringify({
        error: isAbort ? "Upstream timeout" : "Failed to reach backend",
        message: String(err?.message || err),
      }),
      { status: 502, headers: { "content-type": "application/json" } },
    )
  }
}
