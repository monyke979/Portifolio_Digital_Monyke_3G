import Imagem from "../models/imagemModel.js";
import Conteudo from "../models/conteudoModel.js";
import fs from "node:fs/promises";
import path from "node:path";

export const adicionarImagem = async (req, res) => {
  try {
    const { id } = req.params;

    const conteudo = await Conteudo.findByPk(id);

    if (!conteudo) {
      if (req.file) {
        await fs.unlink(req.file.path);
      }

      return res.status(404).json({
        mensagem: "Conteúdo não encontrado"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        mensagem: "Envie uma imagem"
      });
    }

    // Confere a assinatura do arquivo, além do tipo informado pelo navegador.
    const arquivo = await fs.readFile(req.file.path);
    const tipo = req.file.mimetype;
    const jpeg = arquivo.subarray(0, 3).toString("hex") === "ffd8ff";
    const png = arquivo.subarray(0, 8).toString("hex") === "89504e470d0a1a0a";
    const webp = arquivo.toString("ascii", 0, 4) === "RIFF" &&
      arquivo.toString("ascii", 8, 12) === "WEBP";

    if (!((tipo === "image/jpeg" && jpeg) || (tipo === "image/png" && png) ||
      (tipo === "image/webp" && webp))) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ mensagem: "Imagem inválida" });
    }

    const imagem = await Imagem.create({
      caminho: `/uploads/${req.file.filename}`,
      conteudo_id: id
    });

    res.status(201).json(imagem);

  } catch (erro) {
    if (req.file) await fs.unlink(req.file.path).catch(console.error);
    res.status(500).json({
      mensagem: "Erro ao adicionar imagem"
    });
  }
};

export const excluirImagem = async (req, res) => {
  try {
    const imagem = await Imagem.findOne({
      where: { id: req.params.imagemId, conteudo_id: req.params.id }
    });

    if (!imagem) {
      return res.status(404).json({ mensagem: "Imagem não encontrada" });
    }

    await imagem.destroy();
    await fs.unlink(path.join("uploads", path.basename(imagem.caminho))).catch(console.error);
    res.status(204).send();
  } catch (erro) {
    res.status(500).json({ mensagem: "Erro ao excluir imagem" });
  }
};
