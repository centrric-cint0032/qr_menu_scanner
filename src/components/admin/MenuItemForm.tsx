"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MenuItemInput, menuItemSchema } from "@/lib/validations/menu-item.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

interface MenuItemFormProps {
  initialData?: MenuItemInput & { id: string };
  categories: { id: string; name: string }[];
}

export function MenuItemForm({ initialData, categories }: MenuItemFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<MenuItemInput>({
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData ? Number(initialData.price) : 0,
    categoryId: initialData?.categoryId || "",
    allergenInfo: initialData?.allergenInfo || "",
    sortOrder: initialData?.sortOrder ?? 0,
    isAvailable: initialData?.isAvailable ?? true,
    isFeatured: initialData?.isFeatured ?? false,
    trackQuantity: initialData?.trackQuantity ?? false,
    availableQty: initialData?.availableQty ?? null,
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const parsed = menuItemSchema.parse(formData);
      
      const url = initialData 
        ? `/api/v1/admin/menu-items/${initialData.id}` 
        : `/api/v1/admin/menu-items`;
      const method = initialData ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Something went wrong");
      }

      toast.success(initialData ? "Menu item updated" : "Menu item created");
      router.push("/dashboard/menu-items");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input 
            id="name" 
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select 
            value={formData.categoryId} 
            onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
            required
          >
            <SelectTrigger id="category">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Price</Label>
          <Input 
            id="price" 
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
            required 
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sortOrder">Sort Order</Label>
          <Input 
            id="sortOrder" 
            type="number"
            value={formData.sortOrder}
            onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
            required 
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea 
          id="description" 
          value={formData.description || ""}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="allergenInfo">Allergen Info</Label>
        <Input 
          id="allergenInfo" 
          value={formData.allergenInfo || ""}
          onChange={(e) => setFormData({ ...formData, allergenInfo: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-4 p-4 border rounded-md bg-gray-50 dark:bg-gray-900/50">
        <div className="flex items-center justify-between">
          <Label htmlFor="isAvailable" className="cursor-pointer">Available</Label>
          <Switch 
            id="isAvailable" 
            checked={formData.isAvailable}
            onCheckedChange={(checked) => setFormData({ ...formData, isAvailable: checked })}
          />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="isFeatured" className="cursor-pointer">Featured</Label>
          <Switch 
            id="isFeatured" 
            checked={formData.isFeatured}
            onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
          />
        </div>
        <div className="flex items-center justify-between">
          <Label htmlFor="trackQuantity" className="cursor-pointer">Track Quantity</Label>
          <Switch 
            id="trackQuantity" 
            checked={formData.trackQuantity}
            onCheckedChange={(checked) => setFormData({ ...formData, trackQuantity: checked, availableQty: checked ? (formData.availableQty || 0) : null })}
          />
        </div>
        
        {formData.trackQuantity && (
          <div className="pt-2 border-t mt-2">
            <Label htmlFor="availableQty">Available Quantity</Label>
            <Input 
              id="availableQty" 
              type="number"
              className="mt-2"
              value={formData.availableQty ?? ""}
              onChange={(e) => setFormData({ ...formData, availableQty: parseInt(e.target.value) || 0 })}
              required={formData.trackQuantity}
            />
          </div>
        )}
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Saving..." : "Save Menu Item"}
      </Button>
    </form>
  );
}
