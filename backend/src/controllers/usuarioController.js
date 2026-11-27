import Usuario from "../models/usuarioModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: "Informe o email e a senha"
      });
    }

    const usuario = await Usuario.findOne({
      where: { email }
    });

    if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
      return res.status(401).json({
        mensagem: "Email ou senha inválidos"
      });
    }

    const token = jwt.sign(
      { id: usuario.id },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.status(200).json({
      mensagem: "Login realizado com sucesso",
      token
    });

  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao realizar login"
    });
  }
};