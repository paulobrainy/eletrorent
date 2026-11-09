import "../env";
import bcrypt from "bcryptjs";
import { employeeSchema } from "@eletrorent/shared";
import { prisma } from "../lib/prisma";

function arg(flag: string): string {
  const index = process.argv.indexOf(`--${flag}`);
  if (index < 0 || !process.argv[index + 1]) return "";
  return process.argv[index + 1];
}

async function main() {
  const parsed = employeeSchema.safeParse({
    name: arg("name"),
    email: arg("email"),
    password: arg("password"),
    role: "ADMIN",
  });

  if (!parsed.success) {
    console.error(parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("\n"));
    console.error("Uso: npm run create-admin -- --name \"Nome\" --email email@loja.com --password \"Senha123\"");
    process.exitCode = 1;
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.employee.findUnique({ where: { email } });
  if (existing) {
    console.error("Já existe um funcionário com este e-mail.");
    process.exitCode = 1;
    return;
  }

  await prisma.employee.create({
    data: {
      name: parsed.data.name,
      email,
      role: "ADMIN",
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
    },
  });
  console.log(`Administrador criado: ${email}`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
