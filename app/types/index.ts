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

export interface CreateDealInput {
  seller: string;
  arbiter: string;
  amount: string;
  duration: string;
  description: string;
}

export interface DealDetail {
  id: number;
  amount: string;
  buyer: string;
  seller: string;
  arbiter: string;
  status: number;
  statusText: string;
  description: string;
  createdAt: string;
  deadline: string;
}