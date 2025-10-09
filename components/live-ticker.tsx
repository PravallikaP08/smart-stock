"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Badge } from "@/components/ui/badge"

type LiveMsg = Record<string, any>

export default function LiveTicker({ backendUrl }: { backendUrl: string }) {
  const [connected, setConnected] = useState(false)
  const [last, setLast] = useState<LiveMsg | null>(null)
  const wsRef = useRef<WebSocket | null>(null)
  const retryRef = useRef<{ attempts: number; timer?: any; ping?: any }>({ attempts: 0 })

  const wsUrl = useMemo(() => {
    const base = backendUrl.replace(/\/$/, "")
    const protocol = base.startsWith("https://") ? "wss" : "ws"
    const withoutProto = base.replace(/^https?:\/\//i, "")
    return `${protocol}://${withoutProto}/ws`
  }, [backendUrl])

  useEffect(() => {
    let closedByUser = false

    const connect = () => {
      try {
        const ws = new WebSocket(wsUrl)
        wsRef.current = ws

        ws.onopen = () => {
          setConnected(true)
          retryRef.current.attempts = 0
          // Send an initial ping to satisfy servers that expect a message
          try {
            ws.send("ping")
          } catch {}
          // Keepalive ping every 25s
          retryRef.current.ping = setInterval(() => {
            try {
              ws.send("ping")
            } catch {}
          }, 25000)
        }

        ws.onclose = () => {
          setConnected(false)
          if (retryRef.current.ping) {
            clearInterval(retryRef.current.ping)
            retryRef.current.ping = undefined
          }
          if (!closedByUser) {
            retryRef.current.attempts += 1
            const delay = Math.min(10000, 500 * 2 ** (retryRef.current.attempts - 1))
            retryRef.current.timer = setTimeout(connect, delay)
          }
        }

        ws.onerror = () => {
          setConnected(false)
          try {
            ws.close()
          } catch {}
        }

        ws.onmessage = (ev) => {
          try {
            const msg = JSON.parse(ev.data)
            if (Array.isArray(msg) && msg.length > 0) {
              setLast(msg[msg.length - 1])
            } else if (msg && typeof msg === "object") {
              setLast(msg)
            }
          } catch {
            // ignore non-JSON
          }
        }
      } catch {
        retryRef.current.attempts += 1
        const delay = Math.min(10000, 500 * 2 ** (retryRef.current.attempts - 1))
        retryRef.current.timer = setTimeout(connect, delay)
      }
    }

    connect()

    return () => {
      closedByUser = true
      if (retryRef.current.timer) clearTimeout(retryRef.current.timer)
      if (retryRef.current.ping) clearInterval(retryRef.current.ping)
      if (wsRef.current) {
        try {
          wsRef.current.close()
        } catch {}
      }
      wsRef.current = null
    }
  }, [wsUrl])

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-sm">Status:</span>
        <Badge variant={connected ? "default" : "secondary"}>{connected ? "Connected" : "Disconnected"}</Badge>
      </div>

      {last ? (
        <div className="text-sm grid grid-cols-2 gap-2">
          {Object.entries(last)
            .slice(0, 10)
            .map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">{k}</span>
                <span>{String(v)}</span>
              </div>
            ))}
        </div>
      ) : (
        <div className="text-sm text-muted-foreground">Waiting for live messages...</div>
      )}
    </div>
  )
}
