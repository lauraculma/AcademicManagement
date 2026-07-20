import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const hashedPassword = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@academia.com" },
    update: {},
    create: {
      name: "Admin Principal",
      email: "admin@academia.com",
      password: hashedPassword,
      role: Role.Admin,
    },
  });
  console.log(`Admin created: ${admin.email}`);

  const profesor1 = await prisma.user.upsert({
    where: { email: "profesor1@academia.com" },
    update: {},
    create: {
      name: "Carlos López",
      email: "profesor1@academia.com",
      password: hashedPassword,
      role: Role.Profesor,
    },
  });

  const profesor2 = await prisma.user.upsert({
    where: { email: "profesor2@academia.com" },
    update: {},
    create: {
      name: "María García",
      email: "profesor2@academia.com",
      password: hashedPassword,
      role: Role.Profesor,
    },
  });
  console.log(`Profesores created: ${profesor1.email}, ${profesor2.email}`);

  const estudiante1 = await prisma.user.upsert({
    where: { email: "estudiante1@academia.com" },
    update: {},
    create: {
      name: "Ana Martínez",
      email: "estudiante1@academia.com",
      password: hashedPassword,
      role: Role.Estudiante,
    },
  });

  const estudiante2 = await prisma.user.upsert({
    where: { email: "estudiante2@academia.com" },
    update: {},
    create: {
      name: "Pedro Ramírez",
      email: "estudiante2@academia.com",
      password: hashedPassword,
      role: Role.Estudiante,
    },
  });
  console.log(`Estudiantes created: ${estudiante1.email}, ${estudiante2.email}`);

  const subject1 = await prisma.subject.upsert({
    where: { code: "CS101" },
    update: {},
    create: {
      name: "Introducción a la Programación",
      code: "CS101",
      description: "Fundamentos de programación con Python",
      credits: 4,
      professorId: profesor1.id,
    },
  });

  const subject2 = await prisma.subject.upsert({
    where: { code: "CS201" },
    update: {},
    create: {
      name: "Estructuras de Datos",
      code: "CS201",
      description: "Estructuras de datos avanzadas y algoritmos",
      credits: 4,
      professorId: profesor1.id,
    },
  });

  const subject3 = await prisma.subject.upsert({
    where: { code: "MATH101" },
    update: {},
    create: {
      name: "Cálculo Diferencial",
      code: "MATH101",
      description: "Cálculo diferencial e integral",
      credits: 5,
      professorId: profesor2.id,
    },
  });
  console.log(`Subjects created: ${subject1.code}, ${subject2.code}, ${subject3.code}`);

  const enr1 = await prisma.enrollment.upsert({
    where: { studentId_subjectId: { studentId: estudiante1.id, subjectId: subject1.id } },
    update: {},
    create: { studentId: estudiante1.id, subjectId: subject1.id },
  });

  const enr2 = await prisma.enrollment.upsert({
    where: { studentId_subjectId: { studentId: estudiante1.id, subjectId: subject3.id } },
    update: {},
    create: { studentId: estudiante1.id, subjectId: subject3.id },
  });

  const enr3 = await prisma.enrollment.upsert({
    where: { studentId_subjectId: { studentId: estudiante2.id, subjectId: subject1.id } },
    update: {},
    create: { studentId: estudiante2.id, subjectId: subject1.id },
  });

  const enr4 = await prisma.enrollment.upsert({
    where: { studentId_subjectId: { studentId: estudiante2.id, subjectId: subject2.id } },
    update: {},
    create: { studentId: estudiante2.id, subjectId: subject2.id },
  });
  console.log("Enrollments created");

  const gradesData = [
    { enrollmentId: enr1.id, score: 18.5, period: "2026-I" },
    { enrollmentId: enr2.id, score: 15.0, period: "2026-I" },
    { enrollmentId: enr3.id, score: 12.5, period: "2026-I" },
    { enrollmentId: enr4.id, score: 16.0, period: "2026-I" },
  ];

  for (const g of gradesData) {
    await prisma.grade.upsert({
      where: { enrollmentId_period: { enrollmentId: g.enrollmentId, period: g.period } },
      update: { score: g.score },
      create: g,
    });
  }
  console.log("Grades created");

  console.log("\nSeed completed successfully!");
  console.log("\nCredentials (all users):");
  console.log("  Email: admin@academia.com / profesor1@academia.com / etc.");
  console.log("  Password: password123");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
