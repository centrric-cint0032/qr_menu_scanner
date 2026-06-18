import { MenuItemForm } from "@/components/admin/MenuItemForm";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default async function NewMenuItemPage() {
  const session = await auth();
  if (!session?.user?.tenantId) redirect("/login");

  const categories = await prisma.category.findMany({
    where: { tenantId: session.user.tenantId, isActive: true },
    select: { id: true, name: true },
    orderBy: { sortOrder: 'asc' },
  });

  if (categories.length === 0) {
    return (
      <div className="text-center space-y-4 py-10">
        <h3 className="text-lg font-medium">No Categories Found</h3>
        <p className="text-muted-foreground">You must create at least one category before adding menu items.</p>
        <Link href="/dashboard/categories/new" className={buttonVariants({ variant: "default" })}>
          Create Category
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/menu-items" className={buttonVariants({ variant: "ghost", size: "icon" })}>
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h2 className="text-3xl font-bold tracking-tight">New Menu Item</h2>
      </div>
      <MenuItemForm categories={categories} />
    </div>
  );
}
