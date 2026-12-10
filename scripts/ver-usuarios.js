const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const usuarios = await prisma.usuario.findMany({
    select: {
      id: true,
      nombre: true,
      usuario: true,
      rol: true,
      activo: true,
    },
  });

  console.table(usuarios);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });