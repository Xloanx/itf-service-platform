import { prisma } from "@/lib/prisma";
import { PrismaClient, Priority, UserRole } from "@/lib/generated/prisma/client";
import bcrypt from "bcryptjs";

async function main() {
  const ict = await prisma.department.upsert({
    where: { code: "ICT" },
    update: {},
    create: {
      name: "Information and Communication Technology",
      code: "ICT",
    },
  });

  const pass = await prisma.division.upsert({
    where: { code: "ICT_PASS" },
    update: {},
    create: {
      name: "Process Automation and Software Services",
      code: "ICT_PASS",
      departmentId: ict.id,
    },
  });

  const hardware = await prisma.division.upsert({
    where: { code: "ICT_HARDWARE" },
    update: {},
    create: {
      name: "Hardware Division",
      code: "ICT_HARDWARE",
      departmentId: ict.id,
    },
  });

  const network = await prisma.division.upsert({
    where: { code: "ICT_NETWORK" },
    update: {},
    create: {
      name: "Network and Communication Services",
      code: "ICT_NETWORK",
      departmentId: ict.id,
    },
  });

  await prisma.division.upsert({
    where: { code: "ICT_DIRECTORATE" },
    update: {},
    create: {
      name: "Directorate",
      code: "ICT_DIRECTORATE",
      departmentId: ict.id,
    },
  });

  const categories = [
    {
      name: "Software/Application Issue",
      code: "SOFTWARE_ISSUE",
      divisionId: pass.id,
      priority: Priority.MEDIUM,
    },
    {
      name: "Hardware Fault",
      code: "HARDWARE_FAULT",
      divisionId: hardware.id,
      priority: Priority.MEDIUM,
    },
    {
      name: "Network Connectivity Issue",
      code: "NETWORK_CONNECTIVITY",
      divisionId: network.id,
      priority: Priority.HIGH,
    },
  ];

  for (const category of categories) {
    const createdCategory = await prisma.requestCategory.upsert({
      where: { code: category.code },
      update: {},
      create: {
        name: category.name,
        code: category.code,
        departmentId: ict.id,
        divisionId: category.divisionId,
        defaultPriority: category.priority,
      },
    });

    await prisma.routingRule.upsert({
      where: {
        categoryId_divisionId: {
          categoryId: createdCategory.id,
          divisionId: category.divisionId,
        },
      },
      update: {},
      create: {
        categoryId: createdCategory.id,
        divisionId: category.divisionId,
        autoAssign: true,
      },
    });
  }

  const passwordHash = await bcrypt.hash("Password123!", 10);

  await prisma.user.upsert({
    where: { email: "admin@itf.gov.ng" },
    update: {},
    create: {
      fullName: "ICT Service Admin",
      email: "admin@itf.gov.ng",
      passwordHash,
      role: UserRole.SERVICE_ADMIN,
      departmentId: ict.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "hardware.officer@itf.gov.ng" },
    update: {},
    create: {
      fullName: "Hardware Officer",
      email: "hardware.officer@itf.gov.ng",
      passwordHash,
      role: UserRole.SERVICE_OFFICER,
      departmentId: ict.id,
      divisionId: hardware.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "network.officer@itf.gov.ng" },
    update: {},
    create: {
      fullName: "Network Officer",
      email: "network.officer@itf.gov.ng",
      passwordHash,
      role: UserRole.SERVICE_OFFICER,
      departmentId: ict.id,
      divisionId: network.id,
    },
  });

  await prisma.user.upsert({
    where: { email: "pass.officer@itf.gov.ng" },
    update: {},
    create: {
      fullName: "PASS Officer",
      email: "pass.officer@itf.gov.ng",
      passwordHash,
      role: UserRole.SERVICE_OFFICER,
      departmentId: ict.id,
      divisionId: pass.id,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });