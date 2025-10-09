export const dynamic = "force-dynamic"

export async function GET(_req: Request, { params }: { params: { symbol: string } }) {
  const base = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000"
  const upstream = `${base.replace(/\/$/, "")}/stocks/${encodeURIComponent(params.symbol)}`

  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), 8000) // 8s timeout

  try {
    const res = await fetch(upstream, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    })

    if (!res.ok) {
      const text = await res.text().catch(() => "")
      clearTimeout(t)
      return new Response(
        JSON.stringify({
          error: "Upstream error",
          status: res.status,
          upstream,
          preview: text.slice(0, 300),
        }),
        { status: res.status, headers: { "content-type": "application/json" } },
      )
    }

    // Try to parse JSON even if content-type is incorrect
    const bodyText = await res.text()
    try {
      const json = JSON.parse(bodyText)
      clearTimeout(t)
      return new Response(JSON.stringify(json), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    } catch {
      clearTimeout(t)
      return new Response(
        JSON.stringify({
          error: "Upstream did not return JSON",
          upstream,
          preview: bodyText.slice(0, 300),
        }),
        { status: 502, headers: { "content-type": "application/json" } },
      )
    }
  } catch (err: any) {
    clearTimeout(t)
    const isAbort = err?.name === "AbortError"
    return new Response(
      JSON.stringify({
        error: isAbort ? "Upstream timeout" : "Failed to reach backend",
        upstream,
        message: String(err?.message || err),
      }),
      { status: 502, headers: { "content-type": "application/json" } },
    )
  }
}
