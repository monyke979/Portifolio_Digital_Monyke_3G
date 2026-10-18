import Categoria from "../models/categoriaModel.js";

export const criarCategoria = async (req, res) => {
  try {
    const { nome, categoria_pai_id } = req.body;

    if (!nome) {
      return res.status(400).json({
        mensagem: "O nome da categoria é obrigatório"
      });
    }

    const categoria = await Categoria.create({
      nome,
      categoria_pai_id: categoria_pai_id ?? null
    });

    res.status(201).json(categoria);

  } catch (erro) {
    res.status(500).json({
      mensagem: "Erro ao cadastrar categoria"
    });
  }
};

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
