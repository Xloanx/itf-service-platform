import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateSla } from "@/lib/services/sla.service";
import { autoAssignRequest } from "@/lib/services/routing.service";
import { logActivity } from "@/lib/services/activity.service";
import { RequestAction } from "@/lib/generated/prisma/client";

const createRequestSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  categoryId: z.string().min(1),
  requesterId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = createRequestSchema.parse(body);

    const category = await prisma.requestCategory.findUnique({
      where: { id: data.categoryId },
    });

    if (!category || !category.isActive) {
      return NextResponse.json(
        { error: "Invalid request category" },
        { status: 400 }
      );
    }

    const priority = category.defaultPriority;
    const sla = calculateSla(priority);

    const request = await prisma.serviceRequest.create({
      data: {
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
        requesterId: data.requesterId,
        priority,
        responseDueAt: sla.responseDueAt,
        resolutionDueAt: sla.resolutionDueAt,
      },
    });

    await logActivity({
      requestId: request.id,
      actorId: data.requesterId,
      action: RequestAction.CREATED,
      metadata: {
        categoryId: data.categoryId,
        priority,
      },
    });

    await autoAssignRequest(request.id, data.categoryId);

    const finalRequest = await prisma.serviceRequest.findUnique({
      where: { id: request.id },
      include: {
        requester: true,
        category: true,
        assignedTo: true,
        assignedDivision: true,
      },
    });

    return NextResponse.json(finalRequest, { status: 201 });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to create request" },
      { status: 500 }
    );
  }
}