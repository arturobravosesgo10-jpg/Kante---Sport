
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const readline = require("readline/promises");

const prisma = new PrismaClient();

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const password = await rl.question(
      "Escribe la nueva contraseña del administrador: "
    );

    if (password.length < 10) {
      throw new Error("La contraseña debe tener al menos 10 caracteres.");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const resultado = await prisma.usuario.updateMany({
      where: { usuario: "admin" },
      data: { password: passwordHash },
    });

    if (resultado.count === 0) {
      throw new Error("No se encontró el usuario admin.");
    }

    console.log("\n¡Contraseña restablecida correctamente!");
    console.log("Usuario: admin");
    console.log("Ya puedes ingresar a Kante Sport.");
  } finally {
    rl.close();
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
