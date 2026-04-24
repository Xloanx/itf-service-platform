import { Priority } from "@/lib/generated/prisma/client";

export function calculateSla(priority: Priority) {
  const now = new Date();

  const responseHours =
    priority === "CRITICAL" ? 1 :
    priority === "HIGH" ? 2 :
    priority === "MEDIUM" ? 4 : 8;

  const resolutionHours =
    priority === "CRITICAL" ? 4 :
    priority === "HIGH" ? 12 :
    priority === "MEDIUM" ? 24 : 48;

  return {
    responseDueAt: new Date(now.getTime() + responseHours * 60 * 60 * 1000),
    resolutionDueAt: new Date(now.getTime() + resolutionHours * 60 * 60 * 1000),
  };
}