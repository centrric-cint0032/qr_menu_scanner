import { z } from "zod";

export const menuItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  description: z.string().max(500, "Description is too long").optional().nullable(),
  price: z.coerce.number().min(0, "Price must be 0 or greater"),
  categoryId: z.string().min(1, "Category is required"),
  allergenInfo: z.string().max(250, "Allergen info is too long").optional().nullable(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  trackQuantity: z.boolean().default(false),
  availableQty: z.coerce.number().int().min(0).optional().nullable(),
}).refine((data) => {
  if (data.trackQuantity && (data.availableQty === null || data.availableQty === undefined)) {
    return false;
  }
  return true;
}, {
  message: "Available quantity is required when tracking quantity",
  path: ["availableQty"],
});

export type MenuItemInput = z.infer<typeof menuItemSchema>;
