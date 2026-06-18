import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Edit } from "lucide-react";
import { DeleteMenuItemButton } from "@/components/admin/DeleteMenuItemButton";
import { ToggleMenuItemButton } from "@/components/admin/ToggleMenuItemButton";

export default async function MenuItemsPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const menuItems = await prisma.menuItem.findMany({
    where: { tenantId: session.user.tenantId },
    orderBy: [
      { category: { sortOrder: 'asc' } },
      { sortOrder: 'asc' }
    ],
    include: {
      category: { select: { name: true } }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Menu Items</h2>
        <Link href="/dashboard/menu-items/new" className={buttonVariants({ variant: "default" })}>
          Add Menu Item
        </Link>
      </div>

      <div className="border rounded-md bg-white dark:bg-gray-950">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Available</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {menuItems.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="text-muted-foreground">{item.category.name}</TableCell>
                <TableCell className="font-medium">
                  {item.name}
                  {item.isFeatured && <Badge variant="secondary" className="ml-2">Featured</Badge>}
                </TableCell>
                <TableCell>${Number(item.price).toFixed(2)}</TableCell>
                <TableCell>
                  <ToggleMenuItemButton id={item.id} isAvailable={item.isAvailable} />
                </TableCell>
                <TableCell>
                  {item.trackQuantity ? (
                    <Badge variant={item.availableQty && item.availableQty > 0 ? "outline" : "destructive"}>
                      {item.availableQty} left
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-sm">-</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Link href={`/dashboard/menu-items/${item.id}/edit`} className={buttonVariants({ variant: "ghost", size: "icon" })}>
                      <Edit className="h-4 w-4" />
                    </Link>
                    <DeleteMenuItemButton id={item.id} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {menuItems.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                  No menu items found. Create one to get started.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
