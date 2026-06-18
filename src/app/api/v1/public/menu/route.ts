import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get('ref');

  if (!ref) {
    return NextResponse.json({ error: "Missing qr_reference" }, { status: 400 });
  }

  const table = await prisma.table.findUnique({
    where: { qrReference: ref },
    include: {
      tenant: {
        select: { name: true, logoUrl: true, isActive: true }
      }
    }
  });

  if (!table || !table.isActive || !table.tenant.isActive) {
    return NextResponse.json({ error: "Table or Restaurant not found" }, { status: 404 });
  }

  const categories = await prisma.category.findMany({
    where: { 
      tenantId: table.tenantId,
      isActive: true 
    },
    orderBy: { sortOrder: 'asc' },
    include: {
      menuItems: {
        orderBy: { sortOrder: 'asc' }
      }
    }
  });

  return NextResponse.json({
    restaurant: { name: table.tenant.name, logoUrl: table.tenant.logoUrl },
    table: { id: table.id, label: table.label },
    categories: categories.map(c => ({
      id: c.id,
      name: c.name,
      sortOrder: c.sortOrder,
      items: c.menuItems.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price.toString(),
        imageUrl: item.imageUrl,
        isAvailable: item.isAvailable,
        isFeatured: item.isFeatured,
        allergenInfo: item.allergenInfo,
        trackQuantity: item.trackQuantity,
        availableQty: item.availableQty
      }))
    }))
  });
}
