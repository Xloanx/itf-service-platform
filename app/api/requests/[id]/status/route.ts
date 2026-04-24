import { NextResponse } from "next/server";
import { RequestAction, RequestStatus } from "@/lib/generated/prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  validateRoleForStatusChange,
  validateStatusTransition,
} from "@/lib/workflows/status-transition";
import { logActivity } from "@/lib/services/activity.service";

const schema = z.object({
  status: z.nativeEnum(RequestStatus),
  actorId: z.string().min(1),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = schema.parse(body);

    const requestRecord = await prisma.serviceRequest.findUnique({
      where: { id },
    });

    if (!requestRecord) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const actor = await prisma.user.findUnique({
      where: { id: data.actorId },
    });

    if (!actor) {
      return NextResponse.json({ error: "Actor not found" }, { status: 404 });
    }

    validateStatusTransition(requestRecord.status, data.status);

    validateRoleForStatusChange({
      role: actor.role,
      nextStatus: data.status,
      isRequester: requestRecord.requesterId === actor.id,
      isAssignedOfficer: requestRecord.assignedToId === actor.id,
    });

    const now = new Date();

    const updated = await prisma.serviceRequest.update({
      where: { id },
      data: {
        status: data.status,
        firstRespondedAt:
          data.status === "IN_PROGRESS" && !requestRecord.firstRespondedAt
            ? now
            : requestRecord.firstRespondedAt,
        resolvedAt: data.status === "RESOLVED" ? now : requestRecord.resolvedAt,
        closedAt: data.status === "CLOSED" ? now : requestRecord.closedAt,
      },
    });

    await logActivity({
      requestId: id,
      actorId: actor.id,
      action: RequestAction.STATUS_UPDATED,
      metadata: {
        from: requestRecord.status,
        to: data.status,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to update request status" },
      { status: 500 }
    );
  }
}