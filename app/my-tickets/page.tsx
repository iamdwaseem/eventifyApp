"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function MyTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const supabase = createClient()

        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          router.push("/login")
          return
        }

        const { data: ticketsData, error } = await supabase
          .from("tickets")
          .select(
            `
          id,
          qr_code,
          status,
          purchased_at,
          events:event_id (
            id,
            title,
            date,
            location
          )
        `,
          )
          .eq("user_id", user.id)
          .order("purchased_at", { ascending: false })

        if (error) {
          console.error("[v0] Error fetching tickets:", error)
        }

        setTickets(ticketsData || [])
      } catch (error) {
        console.error("[v0] Error in fetchTickets:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTickets()
  }, [router])

  if (isLoading) {
    return <div className="text-center py-12">Loading your tickets...</div>
  }

  return (
    <div className="min-h-screen bg-muted/50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8">My Tickets</h1>

        {!tickets || tickets.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">You haven't booked any tickets yet.</p>
              <Link href="/events">
                <Button>Browse Events</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket: any) => (
              <Card key={ticket.id}>
                <CardHeader>
                  <CardTitle>{ticket.events?.title}</CardTitle>
                  <CardDescription>{new Date(ticket.events?.date).toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Ticket ID</p>
                      <p className="font-mono text-sm">{ticket.id}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">QR Code</p>
                      <p className="font-mono text-sm">{ticket.qr_code}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      <p className="font-semibold capitalize">{ticket.status}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-semibold">{ticket.events?.location}</p>
                    </div>
                  </div>
                  <Link href={`/ticket/${ticket.id}`} className="w-full">
                    <Button variant="outline" className="w-full bg-transparent">
                      View QR Code
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
