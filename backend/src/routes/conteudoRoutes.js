import { randomUUID } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { autenticar } from "../middlewares/authMiddleware.js";

import {
  listarConteudos,
  buscarConteudo,
  criarConteudo,
  editarConteudo,
  excluirConteudo
} from "../controllers/conteudoController.js";

import {
  adicionarImagem, excluirImagem
} from "../controllers/imagemController.js";

const router = Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads/",
    filename: (req, file, cb) => {
      const extensoes = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };
      cb(null, randomUUID() + extensoes[file.mimetype]);
    }
  }),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const tipos = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    cb(null, tipos.includes(file.mimetype));
  }
});

router.get("/", listarConteudos);
router.get("/:id", buscarConteudo);
router.post("/", autenticar, criarConteudo);
router.put("/:id", autenticar, editarConteudo);
router.delete("/:id", autenticar, excluirConteudo);

router.post(
  "/:id/imagens",
  autenticar,
  (req, res, next) => {
    upload.single("imagem")(req, res, (erro) => {
      if (erro) return res.status(400).json({ mensagem: "Imagem inválida ou maior que 5 MB" });
      next();
    });
  },
  adicionarImagem
);

router.delete("/:id/imagens/:imagemId", autenticar, excluirImagem);

export default router;