"use client"

import useSWR from "swr"
import { useMemo } from "react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"

type HistoryRow = {
  date: string
  close: number | null
}

const jsonFetcher = (url: string) =>
  fetch(url, { cache: "no-store" }).then(async (r) => {
    if (!r.ok) {
      let details: any = undefined
      try {
        details = await r.json()
      } catch {}
      const msg = details?.error || `Fetch failed: ${r.status}`
      throw new Error(msg)
    }
    return r.json()
  })

export default function StockChart({
  symbol,
  backendUrl,
}: {
  symbol: string
  backendUrl: string
}) {
  // Use new history proxy endpoint
  const url = `/api/history/${encodeURIComponent(symbol)}`
  const { data, error, isLoading } = useSWR<HistoryRow[]>(url, jsonFetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 10_000,
  })

  const chartData = useMemo(() => {
    if (!data) return []
    const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    return sorted
      .filter((d) => typeof d.close === "number" && d.close !== null)
      .map((d) => ({
        date: new Date(d.date),
        close: d.close as number,
      }))
  }, [data])

  if (isLoading) {
    return <Skeleton className="h-[320px] w-full" />
  }

  if (error) {
    return <div className="text-sm text-destructive">Failed to load: {String(error?.message || error)}</div>
  }

  if (!chartData.length) {
    return <div className="text-sm text-muted-foreground">No data found for {symbol}.</div>
  }

  return (
    <ChartContainer
      className="h-[360px] w-full"
      config={{
        close: { label: "Close", color: "hsl(var(--chart-1))" },
      }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            tickFormatter={(d: Date) => new Date(d).toLocaleDateString(undefined, { month: "short", day: "2-digit" })}
            type="number"
            domain={["auto", "auto"]}
            scale="time"
          />
          <YAxis yAxisId="left" tickFormatter={(v) => `${v}`} width={56} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Line type="monotone" dataKey="close" yAxisId="left" stroke="var(--color-close)" dot={false} name="Close" />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
