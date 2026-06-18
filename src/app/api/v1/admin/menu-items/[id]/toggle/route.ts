import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.tenantId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    if (typeof body.isAvailable !== 'boolean') {
      return NextResponse.json({ error: "Validation Error", details: "isAvailable must be a boolean" }, { status: 400 });
    }

    const existing = await prisma.menuItem.findUnique({
      where: { id },
    });

    if (!existing || existing.tenantId !== session.user.tenantId) {
      return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    const menuItem = await prisma.menuItem.update({
      where: { id },
      data: { isAvailable: body.isAvailable },
    });

    return NextResponse.json(menuItem);
  } catch (error) {
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
