import Categoria from "../models/categoriaModel.js";
import Conteudo from "../models/conteudoModel.js";

async function validarPai(paiId, categoriaId = null) {
  const visitadas = new Set();

  let atual = paiId;

  while (atual !== null) {
    if (atual === categoriaId || visitadas.has(atual)) {
      return false;
    }

    visitadas.add(atual);

    const categoria = await Categoria.findByPk(atual);

    if (!categoria) {
      return false;
    }

    atual = categoria.categoria_pai_id;
  }

  return true;
}

export const listarCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.findAll();
    res.status(200).json(categorias);
  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao listar categorias"
    });
  }
};

export const criarCategoria = async (req, res) => {
  try {
    const { nome, categoria_pai_id } = req.body;

    if (typeof nome !== "string" || !nome.trim()) {
      return res.status(400).json({
        mensagem: "Informe o nome da categoria"
      });
    }

    const paiId = categoria_pai_id
      ? Number(categoria_pai_id)
      : null;

    if (!(await validarPai(paiId))) {
      return res.status(400).json({
        mensagem: "Categoria pai inválida"
      });
    }

    const categoria = await Categoria.create({
      nome: nome.trim(),
      categoria_pai_id: paiId
    });

    res.status(201).json(categoria);

  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao cadastrar categoria"
    });
  }
};

export const editarCategoria = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { nome, categoria_pai_id } = req.body;

    const categoria = await Categoria.findByPk(id);

    if (!categoria) {
      return res.status(404).json({
        mensagem: "Categoria não encontrada"
      });
    }

    if (id === 1 || id === 2) {
      return res.status(400).json({
        mensagem: "As categorias SESI e SENAI são fixas"
      });
    }

    if (typeof nome !== "string" || !nome.trim()) {
      return res.status(400).json({
        mensagem: "Informe o nome da categoria"
      });
    }

    const paiId = categoria_pai_id
      ? Number(categoria_pai_id)
      : null;

    if (!(await validarPai(paiId, id))) {
      return res.status(400).json({
        mensagem: "Relacionamento de categorias inválido"
      });
    }

    await categoria.update({
      nome: nome.trim(),
      categoria_pai_id: paiId
    });

    res.status(200).json(categoria);

  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao editar categoria"
    });
  }
};

export const excluirCategoria = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const categoria = await Categoria.findByPk(id);

    if (!categoria) {
      return res.status(404).json({
        mensagem: "Categoria não encontrada"
      });
    }

    if (id === 1 || id === 2) {
      return res.status(400).json({
        mensagem: "SESI e SENAI não podem ser excluídos"
      });
    }

    const subcategoria = await Categoria.findOne({
      where: { categoria_pai_id: id }
    });

    const conteudo = await Conteudo.findOne({
      where: { categoria_id: id }
    });

    if (subcategoria || conteudo) {
      return res.status(400).json({
        mensagem: "A categoria possui dados vinculados"
      });
    }

    await categoria.destroy();

    res.status(204).send();

  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao excluir categoria"
    });
  }
};