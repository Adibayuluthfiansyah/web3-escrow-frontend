"use client";

import { ethers, type ContractRunner } from "ethers";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "../constant";
import React, { useState, useEffect } from "react";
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
import { CreateDealInput } from "../types";
import { toast } from "sonner";

const STATUS_MAP = [
  "AWAITING_PAYMENT",
  "AWAITING_DELIVERY",
  "IN_PROGRESS",
  "COMPLETE",
  "DISPUTED",
  "REFUNDED",
  "CANCELLED",
];

export default function DashboardPage() {
  const [account, setAccount] = useState<string>("");
  const [deals, setDeals] = useState<EscrowDeal[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"buyer" | "seller" | "arbiter">(
    "buyer"
  );

  // check wallet connection
  useEffect(() => {
    const checkWallet = async () => {
      if (window.ethereum && window.ethereum.selectedAddress) {
        try {
          const accounts = await window.ethereum.request({
            method: "eth_requestAccounts",
          });
          if (accounts && (accounts as string[]).length > 0) {
            setAccount((accounts as string[])[0]);
          }
        } catch (err) {
          console.error("Error fetching accounts:", err);
        }
      }
    };
    checkWallet();
  }, []);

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
              status: STATUS_MAP[Number(deal.status)],
              createdAt: new Date(
                Number(deal.createdAt) * 1000
              ).toLocaleDateString(),
              deadline: new Date(
                Number(deal.deadline) * 1000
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
    fetchDeals();
  }, [account, activeTab]);

  // handle create deal
  const handleCreateDeal = async (formData: CreateDealInput) => {
    setIsModalOpen(false);
    if (!formData.seller || !formData.arbiter || !formData.amount) {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      if (!window.ethereum) return;
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = await getContract(signer);
      const amountInWei = ethers.parseEther(formData.amount);
      const durationInDays = BigInt(formData.duration);
      const tx = await contract.createDeal(
        formData.seller,
        formData.arbiter,
        durationInDays,
        formData.description,
        { value: amountInWei }
      );
      await tx.wait();
      toast.success("Deal created successfully!");
      window.location.reload();
      setIsModalOpen(false);
    } catch (error: unknown) {
      toast.dismiss();
      toast.error("Failed to create deal.");
      console.error("Error creating deal:", error);
    }
  };

  // handle confirm delivery
  const handleConfirmDelivery = async (dealId: number) => {
    if (!window.ethereum) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = await getContract(signer);

      toast.loading("Confirming delivery...");
      const tx = await contract.confirmDelivery(dealId);
      await tx.wait();
      toast.dismiss();
      toast.success("Delivery confirmed successfully!");
      window.location.reload();
    } catch (error: unknown) {
      toast.dismiss();
      toast.error("Failed to confirm delivery.");
      console.error("Error confirming delivery:", error);
    }
  };

  //handle raise dispute
  const handleRaiseDispute = async (dealId: number) => {
    if (!window.ethereum) return;
    if (!confirm("Are you sure you want to raise a dispute?")) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = await getContract(signer);
      toast.loading("Raising dispute...");
      const tx = await contract.raiseDispute(dealId);
      await tx.wait();
      toast.dismiss();
      toast.success("Dispute raised successfully!");
      window.location.reload();
    } catch (error: unknown) {
      toast.dismiss();
      toast.error("Failed to raise dispute.");
      console.error("Error raising dispute:", error);
    }
  };

  // arbiter functions
  const handleResolveDispute = async (
    dealId: number,
    releaseToSeller: boolean
  ) => {
    if (!window.ethereum) return;
    try {
      const actionName = releaseToSeller
        ? "Releasing to Seller"
        : "Refunding Buyer";
      if (!confirm(`Are you sure you want to ${actionName.toLowerCase()}?`))
        return;
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = await getContract(signer);
      toast.loading(`${actionName}...`);
      const tx = await contract.resolveDispute(dealId, releaseToSeller);
      await tx.wait();
      toast.dismiss();
      toast.success(`Dispute resolved: ${actionName} successful!`);
      window.location.reload();
    } catch (error: unknown) {
      toast.dismiss();
      toast.error("Failed to resolve dispute.");
      console.error("Error resolving dispute:", error);
    }
  };

  // handle mark delivery
  const handleMarkDelivery = async (dealId: number) => {
    if (!window.ethereum) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = await getContract(signer);
      toast.loading("Marking delivery...");
      const tx = await contract.markDelivery(dealId);
      await tx.wait();
      toast.dismiss();
      toast.success("Delivery marked successfully!");
      window.location.reload();
    } catch (error: unknown) {
      toast.dismiss();
      toast.error("Failed to mark delivery.");
      console.error("Error marking delivery:", error);
    }
  };

  return (
    <div className="min-h-screen bg-muted/10">
      <Navbar account={account} />

      <CreateDealModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        balance={"0.0"}
        onCreate={handleCreateDeal}
      />

      <div className="min-h-screen bg-muted/10 p-4 md:p-8 flex justify-center">
        <div className="w-full max-w-4xl space-y-6">
          {/* --- HEADER SECTION --- */}
          <Card className="border-2 shadow-sm">
            <div className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="space-y-1 text-center md:text-left">
                <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
                  <span>ESCROW SERVICE</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-mono">
                    {account
                      ? `${account.slice(0, 6)}...${account.slice(-4)}`
                      : "Not Connected"}
                  </span>
                </div>
              </div>

              <Button onClick={() => setIsModalOpen(true)}>
                + Create New Deal
              </Button>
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
            {deals.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground border-dashed border-2 rounded-xl">
                No deals found. Create one to get started!
              </div>
            ) : (
              deals.map((deal) => (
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
                          {deal.description || "No description provided"}
                        </p>
                      </div>

                      <div
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          deal.status === "IN_PROGRESS"
                            ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                            : deal.status === "COMPLETE"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {deal.status.replace("_", " ")}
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
                          {deal.seller.slice(0, 6)}...{deal.seller.slice(-4)}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">Deadline</span>
                        <span className="font-medium">{deal.deadline}</span>
                      </div>
                      <div className="flex justify-between border-b pb-1">
                        <span className="text-muted-foreground">Created</span>
                        <span className="font-medium">{deal.createdAt}</span>
                      </div>
                    </div>
                  </CardContent>
                  {deal.status === "IN_PROGRESS" && deal.role === "buyer" && (
                    <CardFooter className="bg-muted/10 pt-4 flex gap-3 justify-end border-t">
                      <Button
                        variant="default"
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleConfirmDelivery(deal.id)}
                      >
                        Confirm Delivery
                      </Button>

                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleRaiseDispute(deal.id)}
                      >
                        Raise Dispute
                      </Button>
                    </CardFooter>
                  )}
                  {/* --- Seller display --- */}
                  {deal.status === "AWAITING_DELIVERY" &&
                    deal.role === "seller" && (
                      <CardFooter className="bg-muted/10 pt-4 flex gap-3 justify-end border-t">
                        <Button
                          variant="default"
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleMarkDelivery(deal.id)}
                        >
                          Mark as Delivered
                        </Button>
                      </CardFooter>
                    )}

                  {/* --- Arbiter display --- */}
                  {deal.status === "DISPUTED" && deal.role === "arbiter" && (
                    <CardFooter className="bg-muted/10 pt-4 flex gap-3 justify-end border-t">
                      <Button
                        variant="default"
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => handleResolveDispute(deal.id, true)}
                      >
                        Release to Seller
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleResolveDispute(deal.id, false)}
                      >
                        Refund Buyer
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
