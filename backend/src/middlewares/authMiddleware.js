import jwt from "jsonwebtoken";

export const autenticar = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      mensagem: "Acesso não autorizado"
    });
  }

  const token = authorization.split(" ")[1];

  try {
    const usuario = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.usuario = usuario;

    next();

  } catch (erro) {
    return res.status(401).json({
      mensagem: "Token inválido ou expirado"
    });
  }
};