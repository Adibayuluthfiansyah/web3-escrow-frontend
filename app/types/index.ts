export interface EscrowDeal {
  id: number;
  amount: string;
  buyer: string;
  seller: string;
  arbiter: string;
  status: string;
  createdAt: string;
  deadline: string;
  description: string;
  role: "buyer" | "seller" | "arbiter";
}
