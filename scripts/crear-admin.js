const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const password = "Admin123";

  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.usuario.create({
    data: {
      nombre: "Administrador",
      usuario: "admin",
      password: passwordHash,
      rol: "ADMINISTRADOR",
    },
  });

  console.log("Administrador creado correctamente:");
  console.log("Usuario:", admin.usuario);
  console.log("Contraseña:", password);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });