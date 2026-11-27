import { conn } from "../config/conn.js";
import fs from "node:fs/promises";
import path from "node:path";
import Conteudo from "../models/conteudoModel.js";
import Categoria from "../models/categoriaModel.js";
import Usuario from "../models/usuarioModel.js";
import Imagem from "../models/imagemModel.js";

// Listar conteúdos
export const listarConteudos = async (req, res) => {
  try {
   const conteudos = await Conteudo.findAll({
  include: { model: Imagem, as: "imagens" }
    });
  res.status(200).json(conteudos);
  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao listar conteúdos"
    });
  }
};

// Consultar conteúdo pelo ID
export const buscarConteudo = async (req, res) => {
  try {
    const { id } = req.params;
     const conteudo = await Conteudo.findByPk(id, {
  include: { model: Imagem, as: "imagens" }
});

    if (!conteudo) {
      return res.status(404).json({
        mensagem: "Conteúdo não encontrado"
      });
    }

    res.status(200).json(conteudo);
  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao buscar conteúdo"
    });
  }
};

// Cadastrar conteúdo
export const criarConteudo = async (req, res) => {
  try {
   const { titulo, descricao, categoria_id } = req.body;
    const usuario_id = req.usuario.id;

    if (typeof titulo !== "string" || !titulo.trim() || titulo.length > 150 ||
        typeof descricao !== "string" || !descricao.trim() ||
        !Number.isInteger(Number(categoria_id)) || Number(categoria_id) <= 0 || !usuario_id) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos obrigatórios"
      });
    }

    const categoria = await Categoria.findByPk(categoria_id);
    const usuario = await Usuario.findByPk(usuario_id);

    if (!categoria || !usuario) {
      return res.status(404).json({
        mensagem: "Categoria ou usuário não encontrado"
      });
    }

    const conteudo = await Conteudo.create({
      titulo,
      descricao,
      categoria_id,
      usuario_id
    });

    res.status(201).json(conteudo);
  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao cadastrar conteúdo"
    });
  }
};

// Editar conteúdo
export const editarConteudo = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descricao, categoria_id } = req.body;

    if (typeof titulo !== "string" || !titulo.trim() || titulo.length > 150 ||
        typeof descricao !== "string" || !descricao.trim() ||
        !Number.isInteger(Number(categoria_id)) || Number(categoria_id) <= 0) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos obrigatórios"
      });
    }

    const conteudo = await Conteudo.findByPk(id);

    if (!conteudo) {
      return res.status(404).json({
        mensagem: "Conteúdo não encontrado"
      });
    }

    const categoria = await Categoria.findByPk(categoria_id);

    if (!categoria) {
      return res.status(404).json({
        mensagem: "Categoria não encontrada"
      });
    }

    await conteudo.update({
      titulo,
      descricao,
      categoria_id
    });

    res.status(200).json(conteudo);
  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao editar conteúdo"
    });
  }
};

// Excluir conteúdo
export const excluirConteudo = async (req, res) => {
  try {
    const { id } = req.params;
    const conteudo = await Conteudo.findByPk(id);

    if (!conteudo) {
      return res.status(404).json({
        mensagem: "Conteúdo não encontrado"
      });
    }

    const imagens = await Imagem.findAll({ where: { conteudo_id: id } });
    await conn.transaction(async (transaction) => {
      await Imagem.destroy({ where: { conteudo_id: id }, transaction });
      await conteudo.destroy({ transaction });
    });
    for (const imagem of imagens) {
      await fs.unlink(path.join("uploads", path.basename(imagem.caminho))).catch(console.error);
    }

    res.status(204).send();
  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao excluir conteúdo"
    });
  }
};