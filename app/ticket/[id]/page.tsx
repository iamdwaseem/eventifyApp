"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import QRCode from "qrcode.react"

export default function TicketPage() {
  const params = useParams()
  const [ticket, setTicket] = useState<any>(null)
  const [event, setEvent] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTicket = async () => {
      const supabase = createClient()

      const { data: ticketData } = await supabase
        .from("tickets")
        .select(
          `
          id,
          qr_code,
          status,
          events:event_id (
            id,
            title,
            date,
            location
          )
        `,
        )
        .eq("id", params.id)
        .single()

      if (ticketData) {
        setTicket(ticketData)
        setEvent(ticketData.events)
      }

      setIsLoading(false)
    }

    fetchTicket()
  }, [params.id])

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>
  }

  if (!ticket || !event) {
    return <div className="text-center py-12">Ticket not found</div>
  }

  return (
    <div className="min-h-screen bg-muted/50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{event.title}</CardTitle>
          <CardDescription>{new Date(event.date).toLocaleDateString()}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-center">
            <div className="bg-white p-4 rounded-lg">
              <QRCode value={ticket.qr_code} size={256} />
            </div>
          </div>

          <div className="space-y-4 text-center">
            <div>
              <p className="text-sm text-muted-foreground">Ticket ID</p>
              <p className="font-mono text-sm font-semibold">{ticket.id}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">QR Code</p>
              <p className="font-mono text-sm font-semibold">{ticket.qr_code}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p
                className={`font-semibold capitalize ${
                  ticket.status === "redeemed" ? "text-destructive" : "text-green-600"
                }`}
              >
                {ticket.status}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
