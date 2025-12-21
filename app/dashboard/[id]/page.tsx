"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/ui/Navbar";

// MOCK DATA DETAIL (Contoh)
const DEAL_DETAIL = {
  id: 0,
  amount: "1.0",
  status: "IN_PROGRESS",
  createdAt: "2025-12-11 10:30:00",
  deadline: "2025-12-18 10:30:00",
  timeLeft: "6 days 23 hours",
  buyer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  seller: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  arbiter: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
  description:
    "Website development project with React and Tailwind CSS. Expected delivery in 7 days.",
  timeline: [
    { event: "Deal created", date: "Dec 11, 10:30", active: true },
    { event: "Seller marked delivered", date: "Dec 15, 14:20", active: true },
    { event: "Waiting for buyer confirmation...", date: "", active: false },
  ],
};

export default function DealDetailPage({ params }: { params: { id: string } }) {
  // Nanti kita pakai params.id untuk fetch data dari blockchain
  const deal = DEAL_DETAIL;

  return (
    <div className="min-h-screen bg-muted/10">
      <Navbar account={deal.buyer} />

      <main className="container mx-auto p-4 md:p-8 max-w-4xl space-y-6">
        {/* Back Button */}
        <Link href="/dashboard">
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 pl-0 hover:bg-transparent hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Back to Deals
          </Button>
        </Link>

        <div className="grid md:grid-cols-3 gap-6">
          {/* LEFT COLUMN: Main Info */}
          <div className="md:col-span-2 space-y-6">
            {/* DEAL HEADER & STATUS */}
            <Card className="border-2 shadow-sm">
              <CardHeader className="bg-muted/30 border-b pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl font-mono">
                      DEAL #{deal.id}
                    </CardTitle>
                    <p className="text-muted-foreground text-sm mt-1">
                      Created on {deal.createdAt}
                    </p>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-bold border bg-yellow-100 text-yellow-700 border-yellow-200">
                    🟡 {deal.status}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">
                      Amount Held
                    </span>
                    <p className="text-2xl font-bold">{deal.amount} ETH</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">
                      Time Remaining
                    </span>
                    <p className="text-lg font-medium flex items-center gap-2">
                      <Clock className="size-4 text-muted-foreground" />
                      {deal.timeLeft}
                    </p>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <span className="text-sm text-muted-foreground block mb-2">
                    Description
                  </span>
                  <p className="text-sm leading-relaxed bg-muted/20 p-3 rounded-md border">
                    {deal.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* ACTIONS CARD (Buyer View) */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Actions (as Buyer)</CardTitle>
              </CardHeader>
              <CardContent className="flex gap-4">
                <Button className="flex-1 bg-green-600 hover:bg-green-700 gap-2">
                  <CheckCircle2 className="size-4" />
                  Confirm Delivery
                </Button>
                <Button variant="destructive" className="flex-1 gap-2">
                  <AlertTriangle className="size-4" />
                  Raise Dispute
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: Sidebar Info */}
          <div className="space-y-6">
            {/* PARTIES */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase text-muted-foreground tracking-wider">
                  Parties
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>Buyer (You)</span>
                  </div>
                  <div className="p-2 bg-muted/40 rounded font-mono text-xs break-all border">
                    {deal.buyer}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>Seller</span>
                  </div>
                  <div className="p-2 bg-muted/40 rounded font-mono text-xs break-all border">
                    {deal.seller}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span>Arbiter</span>
                  </div>
                  <div className="p-2 bg-muted/40 rounded font-mono text-xs break-all border">
                    {deal.arbiter}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* TIMELINE */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold uppercase text-muted-foreground tracking-wider">
                  Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  {deal.timeline.map((item, index) => (
                    <li key={index} className="flex gap-3 text-sm">
                      <div
                        className={`mt-0.5 size-2 rounded-full flex-shrink-0 ${
                          item.active ? "bg-primary" : "bg-muted-foreground/30"
                        }`}
                      />
                      <div className="space-y-0.5">
                        <p
                          className={
                            item.active
                              ? "text-foreground font-medium"
                              : "text-muted-foreground"
                          }
                        >
                          {item.event}
                        </p>
                        {item.date && (
                          <p className="text-xs text-muted-foreground">
                            {item.date}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
