"use client";

import { ethers, type ContractRunner } from "ethers";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "../constant";
import React, { useState, useEffect, use } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Navbar } from "@/components/ui/Navbar";
import { CreateDealModal } from "@/components/ui/CreateModal";
import { EscrowDeal } from "../types";
import { desc } from "motion/react-client";

const STATUS_MAP = [
  "AWAITING_PAYMENT",
  "AWAITING_DELIVERY",
  "IN_PROGRESS",
  "COMPLETE",
  "DISPUTED",
  "REFUNDED",
  "CANCELLED",
];

const MOCK_DEALS = [
  {
    id: 0,
    amount: "1.0",
    seller: "0x7099...79C8",
    arbiter: "0x3C44...93BC",
    status: "IN_PROGRESS",
    deadline: "2025-12-18",
    description: "Website development",
    role: "buyer",
  },
  {
    id: 1,
    amount: "0.5",
    seller: "0x1234...5678",
    status: "COMPLETE",
    completedAt: "2025-12-10",
    role: "buyer",
  },
];

export default function DashboardPage() {
  const [account, setAccount] = useState<string>("");
  const [deals, setDeals] = useState<EscrowDeal[]>([]);
  const [activeTab, setActiveTab] = useState<"buyer" | "seller" | "arbiter">(
    "buyer"
  );

  const getContract = async (signerOrProvider: ContractRunner) => {
    return new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI.abi,
      signerOrProvider
    );
  };

  useEffect(() => {
    const fetchDeals = async () => {
      if (!window.ethereum || !account) return;
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const contract = await getContract(provider);

        // Ambil list ID deal berdasarkan peran user
        let dealIds = [];
        if (activeTab === "buyer") {
          dealIds = await contract.getBuyerDeals(account);
        } else if (activeTab === "seller") {
          dealIds = await contract.getSellerDeals(account);
        } else {
          dealIds = await contract.getArbiterDeals(account);
        }

        // loop id ambil detail deal
        const fetchedDeals = await Promise.all(
          dealIds.map(async (id: bigint) => {
            const deal = await contract.getDeals(id);
            return {
              id: Number(id),
              amount: ethers.formatEther(deal.amount),
              buyer: deal.buyer,
              seller: deal.seller,
              arbiter: deal.arbiter,
              status: STATUS_MAP[deal.status],
              createdAt: new Date(
                deal.createdAt.toNumber() * 1000
              ).toLocaleString(),
              deadline: new Date(
                deal.deadline.toNumber() * 1000
              ).toLocaleDateString(),
              description: deal.description,
              role: activeTab,
            };
          })
        );
        setDeals(fetchedDeals.reverse());
      } catch (error) {
        console.error("Error fetching deals:", error);
      }
    };
  }, [account, activeTab]);

  return (
    <div className="min-h-screen bg-muted/10">
      <Navbar account={"0xf39F...2266"} />
      <CreateDealModal isOpen={false} onClose={() => {}} balance={"10.0"} />
      <div className="min-h-screen bg-muted/10 p-4 md:p-8 flex justify-center">
        <div className="w-full max-w-4xl space-y-6">
          {/* --- HEADER SECTION --- */}
          <Card className="border-2 shadow-sm">
            <div className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
              {/* Logo & Wallet Info */}
              <div className="space-y-1 text-center md:text-left">
                <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
                  <span>ESCROW SERVICE</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  {/* CLUE: Ganti hardcode ini dengan variabel state 'account' kamu */}
                  <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-mono">
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="size-2 rounded-full bg-green-500 animate-pulse" />
                    Localhost 8545
                  </span>
                </div>
              </div>

              {/* Action Button */}
              {/* CLUE: Pasang onClick handler untuk membuka modal 'Create Deal' */}
              <Button>+ Create New Deal</Button>
            </div>
          </Card>

          {/* --- TABS SECTION --- */}
          <div className="flex space-x-2 bg-background p-1 rounded-lg border w-fit mx-auto md:mx-0">
            {(["buyer", "seller", "arbiter"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`
                px-4 py-2 text-sm font-medium rounded-md transition-all
                ${
                  activeTab === tab
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }
              `}
              >
                My Deals as {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* --- DEALS LIST SECTION --- */}
          <div className="space-y-4">
            {/* CLUE: Disini kamu lakukan .map() pada array deals yang sudah difilter berdasarkan tab */}
            {MOCK_DEALS.map((deal) => (
              <Card
                key={deal.id}
                className="overflow-hidden border shadow-sm hover:shadow-md transition-shadow"
              >
                <CardHeader className="bg-muted/30 pb-4 border-b">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg font-mono">
                        Deal #{deal.id}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {/* CLUE: Render deskripsi deal disini */}
                        {deal.description || "No description provided"}
                      </p>
                    </div>

                    {/* Status Badge */}
                    <div
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        deal.status === "IN_PROGRESS"
                          ? "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400"
                          : "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400"
                      }`}
                    >
                      {deal.status === "IN_PROGRESS"
                        ? "🟡 IN PROGRESS"
                        : "✅ COMPLETE"}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-6 grid md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                  <div className="space-y-3">
                    <div className="flex justify-between border-b pb-1">
                      <span className="text-muted-foreground">Amount</span>
                      <span className="font-bold font-mono">
                        {deal.amount} ETH
                      </span>
                    </div>
                    <div className="flex justify-between border-b pb-1">
                      <span className="text-muted-foreground">Seller</span>
                      <span className="font-mono text-xs bg-muted px-1 rounded">
                        {deal.seller}
                      </span>
                    </div>
                    {deal.arbiter && (
                      <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">Arbiter</span>
                        <span className="font-mono text-xs bg-muted px-1 rounded">
                          {deal.arbiter}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    {deal.status === "IN_PROGRESS" ? (
                      <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">Deadline</span>
                        <span className="font-medium">{deal.deadline}</span>
                      </div>
                    ) : (
                      <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">Completed</span>
                        <span className="font-medium">{deal.completedAt}</span>
                      </div>
                    )}
                  </div>
                </CardContent>

                {/* Action Buttons Footer (Only for Active Deals) */}
                {deal.status === "IN_PROGRESS" && (
                  <CardFooter className="bg-muted/10 pt-4 flex gap-3 justify-end border-t">
                    {/* CLUE: Tampilkan tombol ini HANYA jika user adalah Buyer */}
                    <Button
                      variant="default"
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Confirm Delivery
                    </Button>

                    {/* CLUE: Tampilkan tombol ini jika ada masalah */}
                    <Button variant="destructive" size="sm">
                      Raise Dispute
                    </Button>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
