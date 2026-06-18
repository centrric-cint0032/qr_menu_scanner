import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { menuItemSchema } from "@/lib/validations/menu-item.schema";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const menuItem = await prisma.menuItem.findUnique({
      where: { id },
      include: { category: true }
    });

    if (!menuItem || menuItem.tenantId !== session.user.tenantId) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    return NextResponse.json(menuItem);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const result = menuItemSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Validation Error", details: result.error.errors }, { status: 400 });
    }

    const existing = await prisma.menuItem.findUnique({
      where: { id },
    });

    if (!existing || existing.tenantId !== session.user.tenantId) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    if (result.data.categoryId !== existing.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: result.data.categoryId }
      });
      if (!category || category.tenantId !== session.user.tenantId) {
        return NextResponse.json({ error: "Invalid category" }, { status: 400 });
      }
    }

    const menuItem = await prisma.menuItem.update({
      where: { id },
      data: result.data,
    });

    return NextResponse.json(menuItem);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.menuItem.findUnique({
      where: { id },
    });

    if (!existing || existing.tenantId !== session.user.tenantId) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    await prisma.menuItem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
