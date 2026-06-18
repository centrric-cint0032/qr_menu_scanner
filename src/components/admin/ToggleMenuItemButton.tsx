"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

export function ToggleMenuItemButton({ id, isAvailable }: { id: string, isAvailable: boolean }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const onToggle = async (checked: boolean) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/v1/admin/menu-items/${id}/toggle`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: checked }),
      });

      if (!res.ok) throw new Error("Failed to update status");
      
      toast.success(checked ? "Item marked as available" : "Item marked as unavailable");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Switch 
      checked={isAvailable} 
      onCheckedChange={onToggle} 
      disabled={isLoading} 
    />
  );
}
