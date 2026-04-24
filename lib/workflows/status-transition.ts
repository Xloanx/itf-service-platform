import { RequestStatus, UserRole } from "@/lib/generated/prisma/client";

const allowedTransitions: Record<RequestStatus, RequestStatus[]> = {
  OPEN: ["ASSIGNED", "CANCELLED"],
  ASSIGNED: ["IN_PROGRESS", "ESCALATED", "CANCELLED"],
  IN_PROGRESS: ["RESOLVED", "ESCALATED"],
  RESOLVED: ["CLOSED", "REOPENED"],
  CLOSED: [],
  ESCALATED: ["ASSIGNED", "IN_PROGRESS", "RESOLVED"],
  REOPENED: ["ASSIGNED", "IN_PROGRESS", "ESCALATED"],
  CANCELLED: [],
};

export function validateStatusTransition(
  currentStatus: RequestStatus,
  nextStatus: RequestStatus
) {
  const allowed = allowedTransitions[currentStatus];

  if (!allowed.includes(nextStatus)) {
    throw new Error(`Invalid transition from ${currentStatus} to ${nextStatus}`);
  }
}

export function validateRoleForStatusChange(params: {
  role: UserRole;
  nextStatus: RequestStatus;
  isRequester: boolean;
  isAssignedOfficer: boolean;
}) {
  const { role, nextStatus, isRequester, isAssignedOfficer } = params;

  if (role === "SYSTEM_ADMIN" || role === "SERVICE_ADMIN") return;

  if (nextStatus === "IN_PROGRESS" && isAssignedOfficer) return;

  if (nextStatus === "RESOLVED" && isAssignedOfficer) return;

  if ((nextStatus === "CLOSED" || nextStatus === "REOPENED") && isRequester) return;

  throw new Error("You are not allowed to perform this status change");
}