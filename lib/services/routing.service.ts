import { prisma } from "@/lib/prisma";
import { AssignmentMethod, RequestAction, UserRole } from "@/lib/generated/prisma/client";
import { logActivity } from "./activity.service";

export async function autoAssignRequest(requestId: string, categoryId: string) {
  const rule = await prisma.routingRule.findFirst({
    where: {
      categoryId,
      isActive: true,
      autoAssign: true,
    },
    include: {
      division: true,
    },
  });

  if (!rule) {
    return null;
  }

  const officers = await prisma.user.findMany({
    where: {
      role: UserRole.SERVICE_OFFICER,
      divisionId: rule.divisionId,
      isActive: true,
    },
    include: {
      assignedRequests: {
        where: {
          status: {
            in: ["ASSIGNED", "IN_PROGRESS", "ESCALATED", "REOPENED"],
          },
        },
        select: {
          id: true,
        },
      },
    },
  });

  if (officers.length === 0) {
    return null;
  }

  const selectedOfficer = officers.sort(
    (a, b) => a.assignedRequests.length - b.assignedRequests.length
  )[0];

  const updatedRequest = await prisma.serviceRequest.update({
    where: { id: requestId },
    data: {
      assignedToId: selectedOfficer.id,
      assignedDivisionId: rule.divisionId,
      status: "ASSIGNED",
      assignments: {
        create: {
          assignedToId: selectedOfficer.id,
          method: AssignmentMethod.AUTO,
        },
      },
    },
  });

  await logActivity({
    requestId,
    actorId: null,
    action: RequestAction.AUTO_ASSIGNED,
    metadata: {
      assignedToId: selectedOfficer.id,
      divisionId: rule.divisionId,
    },
  });

  return updatedRequest;
}