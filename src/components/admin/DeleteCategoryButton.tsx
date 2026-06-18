"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

export function DeleteCategoryButton({ id }: { id: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const onDelete = async () => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/v1/admin/categories/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to delete");
      }

      toast.success("Category deleted");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Button variant="ghost" size="icon" onClick={onDelete} disabled={isDeleting} className="text-red-500 hover:text-red-600">
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
