"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { CONTRACT_ABI, CONTRACT_ADDRESS } from "@/app/constant";
import { ethers, type ContractRunner } from "ethers";
import { DealDetail } from "@/app/types";
import { ArrowLeft, AlertTriangle, Clock, User, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Navbar } from "@/components/ui/Navbar";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";

interface PartyCardProps {
  role: string;
  address: string;
  icon: React.ReactNode;
}

const STATUS_MAP = [
  "AWAITING_PAYMENT",
  "AWAITING_DELIVERY",
  "IN_PROGRESS",
  "COMPLETE",
  "DISPUTED",
  "REFUNDED",
  "CANCELLED",
];

export default function DealDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const [deal, setDeal] = useState<DealDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [account, setAccount] = useState<string>("");

  const getContract = async (provider: ContractRunner) => {
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI.abi, provider);
  };

  useEffect(() => {
    const fetchDataDetails = async () => {
      if (!window.ethereum) return;
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);

        // get account
        const accounts = await provider.listAccounts();
        if (accounts.length > 0) setAccount(accounts[0].address);

        // get deal data
        const contract = await getContract(provider);
        const dealData = await contract.getDeals(BigInt(id));

        setDeal({
          id: Number(dealData.id),
          amount: ethers.formatEther(dealData.amount),
          buyer: dealData.buyer,
          seller: dealData.seller,
          arbiter: dealData.arbiter,
          status: Number(dealData.status),
          // Mapping status number ke text (aman karena array access)
          statusText: STATUS_MAP[Number(dealData.status)] || "UNKNOWN",
          description: dealData.description,
          createdAt: new Date(
            Number(dealData.createdAt) * 1000
          ).toLocaleString(),
          deadline: new Date(Number(dealData.deadline) * 1000).toLocaleString(),
        });
      } catch (error) {
        console.error("Error fetching deal:", error);
        toast.error("Deal not found or error fetching data");
      } finally {
        setLoading(false);
      }
    };
    fetchDataDetails();
  }, [id]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner width={50} height={50} className="text-primary animate-spin" />
      </div>
    );
  if (!deal)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-xl font-semibold">Deal not found</h2>
        <button
          onClick={() => router.back()}
          className="mt-4 px-4 py-2 bg-primary text-white rounded"
        >
          Back To Dashboard
        </button>
      </div>
    );

  return (
    <div className="min-h-screen bg-muted/10">
      <Navbar account={account} />

      <main className="container mx-auto p-4 md:p-8 max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4 pl-0 hover:pl-2 transition-all"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>

        <Card className="shadow-lg border-2">
          <CardHeader className="border-b bg-muted/20 pb-6">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl font-mono">
                  Deal #{deal.id}
                </CardTitle>
                <p className="text-muted-foreground mt-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" /> Posted on {deal.createdAt}
                </p>
              </div>
              <div
                className={`px-4 py-2 rounded-full text-sm font-bold border ${
                  deal.statusText === "IN_PROGRESS"
                    ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                    : deal.statusText === "COMPLETE"
                    ? "bg-green-100 text-green-800 border-green-200"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {deal.statusText.replace("_", " ")}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-8 pt-6">
            {/* Amount  */}
            <div className="bg-primary/5 p-6 rounded-xl border border-primary/10 text-center">
              <span className="text-muted-foreground text-sm uppercase tracking-wider font-semibold">
                Escrow Amount
              </span>
              <div className="text-4xl font-bold font-mono text-primary mt-2">
                {deal.amount} ETH
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                Document Description
              </h3>
              <p className="text-muted-foreground leading-relaxed bg-background p-4 rounded-lg border">
                {deal.description}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <PartyCard
                role="Buyer"
                address={deal.buyer}
                icon={<User className="h-4 w-4" />}
              />
              <PartyCard
                role="Seller"
                address={deal.seller}
                icon={<User className="h-4 w-4" />}
              />
              <PartyCard
                role="Arbiter"
                address={deal.arbiter}
                icon={<Shield className="h-4 w-4" />}
              />
            </div>

            {/* Deadline  */}
            <div className="flex items-center gap-3 bg-red-50 text-red-700 p-4 rounded-lg border border-red-100">
              <AlertTriangle className="h-5 w-5" />
              <div>
                <span className="font-bold">Deadline:</span> {deal.deadline}
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/20 border-t p-6">
            <p className="text-xs text-muted-foreground w-full text-center">
              Contract Address: {CONTRACT_ADDRESS}
            </p>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}

function PartyCard({ role, address, icon }: PartyCardProps) {
  return (
    <div className="p-4 rounded-lg border bg-background flex flex-col gap-2 hover:border-primary/50 transition-colors shadow-sm group">
      <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-wider group-hover:text-primary">
        {icon} {role}
      </div>
      <div
        className="font-mono text-xs truncate bg-muted/50 p-2 rounded select-all"
        title={address}
      >
        {address}
      </div>
    </div>
  );
}
