export function caminhoCategoria(categoria, categorias) {
  const nomes = [];
  const visitadas = new Set();

  let atual = categoria;

  while (atual && !visitadas.has(atual.id)) {
    visitadas.add(atual.id);
    nomes.unshift(atual.nome);

    atual = categorias.find(
      (item) => item.id === atual.categoria_pai_id
    );
  }

  return nomes.join(" / ");
}