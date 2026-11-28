import { caminhoCategoria } from "../utils/categorias";

function SelecionarCategoria({ categorias, valor, onChange }) {
  const caminho = [];
  let atual = categorias.find(c => c.id === Number(valor));

  while (atual && !caminho.includes(atual.id)) {
    caminho.unshift(atual.id);

    atual = categorias.find(
      c => c.id === atual.categoria_pai_id
    );
  }

  function exibirSelect(nivel, paiId) {
    const opcoes = categorias
      .filter(c => c.categoria_pai_id === paiId)
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", {
        numeric: true
      }));

    if (!opcoes.length) return null;

    const selecionada = caminho[nivel] || "";

    const rotulos = [
      "Instituição",
      caminho[0] === 1
        ? "Área do conhecimento"
        : "Unidade curricular",
      caminho[0] === 1
        ? "Bimestre ou seção anual"
        : "Seção",
      "Seção"
    ];

    return (
      <div className="categoria-etapa">
        <label>{rotulos[nivel] || "Subcategoria"}</label>

        <select
          value={selecionada}
          onChange={e =>
            onChange(Number(e.target.value) || paiId || "")
          }
        >
          <option value="">Selecione</option>

          {opcoes.map(c => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </select>

        {selecionada &&
          exibirSelect(nivel + 1, selecionada)}
      </div>
    );
  }

  return (
    <div className="seletor-categorias">
      {exibirSelect(0, null)}

      {valor && (
        <p className="categoria-escolhida">
          <strong>Categoria selecionada:</strong>

          <span>
            {caminhoCategoria(
              categorias.find(c => c.id === Number(valor)),
              categorias
            )}
          </span>
        </p>
      )}
    </div>
  );
}

export default SelecionarCategoria;