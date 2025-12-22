"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CreateDealInput } from "@/app/types";

interface CreateDealModalProps {
  isOpen: boolean;
  onClose: () => void;
  balance: string;
  onCreate: (formData: CreateDealInput) => void;
}

export function CreateDealModal({
  isOpen,
  onClose,
  balance,
  onCreate,
}: CreateDealModalProps) {
  const [formData, setFormData] = useState<CreateDealInput>({
    seller: "",
    arbiter: "",
    amount: "",
    duration: "",
    description: "",
  });

  if (!isOpen) {
    return null;
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = () => {
    console.log("Creating deal with data:", formData);
    onCreate(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <Card className="w-full max-w-lg shadow-xl border-2 animate-in zoom-in-95 duration-200 bg-background">
        <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
          <CardTitle>Create New Escrow Deal</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="-mr-2"
          >
            <X className="size-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-4 pt-6">
          {/* Seller Address */}
          <div className="space-y-2">
            <Label htmlFor="seller">Seller Address *</Label>
            <Input
              id="seller"
              placeholder="0x..."
              value={formData.seller}
              onChange={handleChange}
            />
          </div>

          {/* Arbiter Address */}
          <div className="space-y-2">
            <Label htmlFor="arbiter">Arbiter Address *</Label>
            <Input
              id="arbiter"
              placeholder="0x..."
              value={formData.arbiter}
              onChange={handleChange}
            />
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              Arbiter is a neutral party who resolves disputes
            </p>
          </div>

          {/* Amount & Duration Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (ETH) *</Label>
              <div className="relative">
                <Input
                  id="amount"
                  type="number"
                  placeholder="1.0"
                  className="pr-12"
                  value={formData.amount}
                  onChange={handleChange}
                />
                <span className="absolute right-3 top-2 text-sm text-muted-foreground font-medium">
                  ETH
                </span>
              </div>
              <p className="text-xs text-muted-foreground text-right">
                Balance:{" "}
                <span className="font-mono text-primary">{balance} ETH</span>
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (Days) *</Label>
              <div className="relative">
                <Input
                  id="duration"
                  type="number"
                  placeholder="7"
                  className="pr-12"
                  value={formData.duration}
                  onChange={handleChange}
                />
                <span className="absolute right-3 top-2 text-sm text-muted-foreground font-medium">
                  days
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe the agreement details..."
              className="resize-none"
              rows={3}
              value={formData.description}
              onChange={handleChange}
            />
          </div>
        </CardContent>

        <CardFooter className="flex justify-between border-t pt-6 bg-muted/20">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button className="w-32" onClick={handleSubmit}>
            Create Deal
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
