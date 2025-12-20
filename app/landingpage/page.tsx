"use client";

import { ethers, type Eip1193Provider } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../constant";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardContent, CardHeader } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export function LandingPage() {
  const [balance, setBalance] = useState("0");
  const [connected, setConnected] = useState(false);
  const [account, setAccount] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (window.ethereum && window.ethereum.selectedAddress) {
      router.push("/dashboard");
    }
  }, [router]);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        toast.error("MetaMask is not installed");
        return;
      }
      const accounts = (await window.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];
      const userAddress = accounts[0];
      setAccount(userAddress);
      setIsConnected(true);
      toast.success("Wallet connected! Redirecting...");
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 2000);
    } catch (error) {
      console.error("Error connecting wallet:", error);
      toast.error("Failed to connect wallet");
    }
  };

  return (
    <div className="w-full max-w-3xl border rounded-xl bg-background shadow-xl overflow-hidden">
      {/* Header Section */}
      <header className="flex justify-center items-center p-6 border-b bg-muted/20">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <span>ESCROW SERVICE MAKE YOUR TRANSACTIONS SECURE</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-8 md:p-12 space-y-10 flex flex-col items-center">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight lg:text-4xl text-foreground">
            Secure P2P Transactions
          </h1>
        </div>

        {/*  Card */}
        <Card className="w-full max-w-md shadow-lg border-2">
          <CardHeader className="text-center space-y-4 pb-2">
            <CardTitle className="text-xl leading-relaxed">
              Please connect your wallet <br />
              to create or view escrow deals
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center pt-4 pb-6">
            {/* Connect Wallet Button */}
            <Button
              size="lg"
              className="w-full font-semibold cursor-pointer hover:bg-primary/70"
              onClick={connectWallet}
              disabled={isConnected}
            >
              Connect Wallet
            </Button>
          </CardContent>
        </Card>
      </main>

      {/* Footer / Instructions Section */}
      <footer className="bg-muted/30 p-6 border-t">
        <div className="max-w-md mx-auto space-y-4">
          <h3 className="font-semibold text-foreground">How it works:</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-3">
              <span className="flex items-center justify-center size-6 rounded-full bg-primary/10 text-primary font-bold text-xs">
                1
              </span>
              <span>Buyer deposits ETH</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex items-center justify-center size-6 rounded-full bg-primary/10 text-primary font-bold text-xs">
                2
              </span>
              <span>Seller delivers service/product</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex items-center justify-center size-6 rounded-full bg-primary/10 text-primary font-bold text-xs">
                3
              </span>
              <span>Buyer confirms → Seller gets paid</span>
            </li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
