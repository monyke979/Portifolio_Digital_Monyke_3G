
import Usuario from "./usuarioModel.js";
import Categoria from "./categoriaModel.js";
import Conteudo from "./conteudoModel.js";
import Imagem from "./imagemModel.js";

Usuario.hasMany(Conteudo, {
  foreignKey: "usuario_id"
});

Conteudo.belongsTo(Usuario, {
  foreignKey: "usuario_id"
});

Categoria.hasMany(Conteudo, {
  foreignKey: "categoria_id"
});

Conteudo.belongsTo(Categoria, {
  foreignKey: "categoria_id"
});

Conteudo.hasMany(Imagem, {
  as: "imagens",
  foreignKey: "conteudo_id"
});

Imagem.belongsTo(Conteudo, {
  foreignKey: "conteudo_id"
});

Categoria.hasMany(Categoria, {
  foreignKey: "categoria_pai_id",
  as: "subcategorias"
});

Categoria.belongsTo(Categoria, {
  foreignKey: "categoria_pai_id",
  as: "categoriaPai"
});

export { Usuario, Categoria, Conteudo, Imagem };
