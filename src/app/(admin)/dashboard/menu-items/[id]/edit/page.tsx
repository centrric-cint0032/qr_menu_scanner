import { MenuItemForm } from "@/components/admin/MenuItemForm";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function EditMenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const { id } = await params;
  
  const [menuItem, categories] = await Promise.all([
    prisma.menuItem.findUnique({ where: { id } }),
    prisma.category.findMany({
      where: { tenantId: session.user.tenantId, isActive: true },
      select: { id: true, name: true },
      orderBy: { sortOrder: 'asc' },
    }),
  ]);

  if (!menuItem || menuItem.tenantId !== session.user.tenantId) {
    redirect("/dashboard/menu-items");
  }

  // Convert decimal to number for form
  const serializedMenuItem = {
    ...menuItem,
    price: Number(menuItem.price),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/menu-items" className={buttonVariants({ variant: "ghost", size: "icon" })}>
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h2 className="text-3xl font-bold tracking-tight">Edit Menu Item</h2>
      </div>
      <MenuItemForm initialData={serializedMenuItem} categories={categories} />
    </div>
  );
}
