import "dotenv/config";
import bcrypt from "bcryptjs";
import Usuario from "./models/usuarioModel.js";
import { conn } from "./config/conn.js";

try {
  const email = process.env.ADMIN_EMAIL;
  const senha = process.env.ADMIN_SENHA;

  if (!email || !senha) {
    throw new Error("Configure o email e a senha no .env");
  }

  const existente = await Usuario.findOne({
    where: { email }
  });

  if (existente) {
    console.log("Usuário já cadastrado");
  } else {
    const senhaHash = await bcrypt.hash(senha, 10);

    await Usuario.create({
      email,
      senha: senhaHash
    });

    console.log("Administradora cadastrada com sucesso!");
  }

} catch (erro) {
  console.log(erro.message);
} finally {
  await conn.close();
}