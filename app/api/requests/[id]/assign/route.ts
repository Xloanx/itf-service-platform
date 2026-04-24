import { NextResponse } from "next/server";
import { AssignmentMethod, RequestAction, UserRole } from "@/lib/generated/prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/services/activity.service";

const schema = z.object({
  assignedToId: z.string().min(1),
  assignedById: z.string().min(1),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = schema.parse(body);

    const admin = await prisma.user.findUnique({
      where: { id: data.assignedById },
    });

    if (!admin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    if (admin.role !== UserRole.SERVICE_ADMIN && admin.role !== UserRole.SYSTEM_ADMIN) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const officer = await prisma.user.findUnique({
      where: { id: data.assignedToId },
    });

    if (!officer || officer.role !== UserRole.SERVICE_OFFICER) {
      return NextResponse.json(
        { error: "Invalid officer selected" },
        { status: 400 }
      );
    }

    const updated = await prisma.serviceRequest.update({
      where: { id },
      data: {
        assignedToId: officer.id,
        assignedDivisionId: officer.divisionId,
        status: "ASSIGNED",
        assignments: {
          create: {
            assignedToId: officer.id,
            assignedById: admin.id,
            method: AssignmentMethod.MANUAL,
          },
        },
      },
    });

    await logActivity({
      requestId: id,
      actorId: admin.id,
      action: RequestAction.MANUALLY_ASSIGNED,
      metadata: {
        assignedToId: officer.id,
        divisionId: officer.divisionId,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to assign request" },
      { status: 500 }
    );
  }
}