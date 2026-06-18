import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { menuItemSchema } from "@/lib/validations/menu-item.schema";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const menuItems = await prisma.menuItem.findMany({
      where: { tenantId: session.user.tenantId },
      orderBy: [
        { category: { sortOrder: 'asc' } },
        { sortOrder: 'asc' },
      ],
      include: {
        category: {
          select: { id: true, name: true, sortOrder: true }
        }
      }
    });

    return NextResponse.json(menuItems);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = menuItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation Error", details: result.error.errors }, { status: 400 });
    }

    // Verify category belongs to tenant
    const category = await prisma.category.findUnique({
      where: { id: result.data.categoryId }
    });

    if (!category || category.tenantId !== session.user.tenantId) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        ...result.data,
        tenantId: session.user.tenantId,
      },
    });

    return NextResponse.json(menuItem, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
