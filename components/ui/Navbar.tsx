"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";

export function Navbar({ account }: { account?: string }) {
  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 sticky top-0 z-50">
      <div className="flex h-16 items-center px-6 container mx-auto justify-between">
        {/* Logo / Brand */}
        <Link
          href="/dashboard"
          className="flex items-center gap-2 font-bold text-xl tracking-tight"
        >
          <span>ESCROW DAPP</span>
        </Link>

        {/* Navigation & Wallet Status */}
        <div className="flex items-center gap-4">
          {/* Menu Links */}
          <div className="hidden md:flex gap-6 text-sm font-medium text-muted-foreground">
            <Link
              href="/dashboard"
              className="hover:text-primary transition-colors"
            >
              Dashboard
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              Disputes
            </Link>
            <Link href="#" className="hover:text-primary transition-colors">
              History
            </Link>
          </div>

          {/* Wallet Address Display */}
          {account ? (
            <Button variant="outline" className="gap-2 font-mono text-xs">
              <div className="size-2 rounded-full bg-green-500 animate-pulse" />
              {account.slice(0, 6)}...{account.slice(-4)}
            </Button>
          ) : (
            <Button size="sm">
              <Wallet className="mr-2 size-4" />
              Connect Wallet
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
