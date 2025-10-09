"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import StockChart from "@/components/stock-chart"
import LiveTicker from "@/components/live-ticker"

export default function Page() {
  const [symbol, setSymbol] = useState<string>("BTC-USD")
  const [activeSymbol, setActiveSymbol] = useState<string>("BTC-USD")

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000"

  const wsPreview =
    (backendUrl.startsWith("https://") ? "wss" : "ws") +
    "://" +
    backendUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "") +
    "/ws"

  return (
    <main className="mx-auto w-full max-w-6xl p-6 space-y-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-pretty">AlgoTrade Dashboard</h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Visualize historical Close prices and monitor live strategy signals from your FastAPI backend.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Input
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            placeholder="Enter symbol, e.g. BTC-USD"
            className="w-[220px]"
            aria-label="Symbol"
          />
          <Button onClick={() => setActiveSymbol(symbol)} aria-label="Load symbol">
            Load
          </Button>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-balance">Historical Close — {activeSymbol}</CardTitle>
            <CardDescription className="text-pretty">
              Data via proxy: {"/api/history/"}
              {activeSymbol}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StockChart symbol={activeSymbol} backendUrl={backendUrl} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-balance">Live Feed</CardTitle>
            <CardDescription className="text-pretty">Listening on WebSocket {wsPreview}</CardDescription>
          </CardHeader>
          <CardContent>
            <LiveTicker backendUrl={backendUrl} />
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
