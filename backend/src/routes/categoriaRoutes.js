import { autenticar } from "../middlewares/authMiddleware.js";

import { Router } from "express";
import {
  criarCategoria,
  listarCategorias,
  editarCategoria,
  excluirCategoria
} from "../controllers/categoriaController.js";

const router = Router();

router.get("/", listarCategorias);
router.post("/", autenticar, criarCategoria);
router.put("/:id", autenticar, editarCategoria);
router.delete("/:id", autenticar, excluirCategoria);

export default router;