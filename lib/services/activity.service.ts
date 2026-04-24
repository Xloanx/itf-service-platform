import { prisma } from "@/lib/prisma";
import { RequestAction } from "@/lib/generated/prisma/client";

type LogActivityParams = {
  requestId: string;
  actorId?: string | null;
  action: RequestAction;
  metadata?: Record<string, unknown>;
};

export async function logActivity({
  requestId,
  actorId,
  action,
  metadata,
}: LogActivityParams) {
  return prisma.activityLog.create({
    data: {
      requestId,
      actorId: actorId ?? null,
      action,
      metadata: (metadata ?? {}) as any,
    },
  });
}