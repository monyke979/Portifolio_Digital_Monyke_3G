import { useState, useEffect } from "react";
import { caminhoCategoria } from "../utils/categorias";

function GerenciarCategorias({ token }) {
  const [categorias, setCategorias] = useState([]);
  const [nome, setNome] = useState("");
  const [pai, setPai] = useState("");
  const [pais, setPais] = useState([]);
  const [idEdicao, setIdEdicao] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [pesquisa, setPesquisa] = useState("");
  const [pesquisaPais, setPesquisaPais] = useState("");
  const [selecionadas, setSelecionadas] = useState([]);
  const [ocupado, setOcupado] = useState(false);

  const url = "http://localhost:3333/api/categorias";

  async function carregar() {
    try {
      const resposta = await fetch(url);

      if (!resposta.ok) throw new Error();

      setCategorias(await resposta.json());
    } catch {
      setMensagem("Erro ao carregar categorias");
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  function limpar() {
    setNome("");
    setPai("");
    setPais([]);
    setIdEdicao(null);
    setPesquisaPais("");
  }

  function selecionarPai(id) {
    setPais(anteriores =>
      anteriores.includes(id)
        ? anteriores.filter(p => p !== id)
        : [...anteriores, id]
    );
  }

  function selecionarInstituicao(id) {
    const lista = categorias
      .filter(c => c.categoria_pai_id === id)
      .map(c => c.id);

    setPais(lista);
  }

  function selecionarCategoria(id) {
    setSelecionadas(anteriores =>
      anteriores.includes(id)
        ? anteriores.filter(c => c !== id)
        : [...anteriores, id]
    );
  }

  const categoriasFiltradas = categorias.filter(c =>
    caminhoCategoria(c, categorias)
      .toLowerCase()
      .includes(pesquisa.toLowerCase())
  );

  const paisFiltrados = categorias.filter(c =>
    caminhoCategoria(c, categorias)
      .toLowerCase()
      .includes(pesquisaPais.toLowerCase())
  );

  function selecionarTodas() {
    setSelecionadas(
      categoriasFiltradas
        .filter(c => c.id !== 1 && c.id !== 2)
        .map(c => c.id)
    );
  }

  async function salvar(evento) {
    evento.preventDefault();

    if (!nome.trim() || ocupado) return;

    setOcupado(true);
    setMensagem("");

    try {
      if (idEdicao) {
        const resposta = await fetch(`${url}/${idEdicao}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            nome: nome.trim(),
            categoria_pai_id: pai ? Number(pai) : null
          })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
          setMensagem(dados.mensagem);
          return;
        }

        setMensagem("Categoria atualizada!");
        limpar();

      } else {
        const listaPais = pais.length ? pais : [null];

        if (!pais.length) {
          if (!window.confirm("Cadastrar sem categoria pai?")) {
            return;
          }
        }

        let cadastradas = 0;
        let duplicadas = 0;
        let falhas = 0;

        for (const idPai of listaPais) {
          const existe = categorias.some(c =>
            c.nome.trim().toLowerCase() ===
              nome.trim().toLowerCase() &&
            c.categoria_pai_id === idPai
          );

          if (existe) {
            duplicadas++;
            continue;
          }

          try {
            const resposta = await fetch(url, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({
                nome: nome.trim(),
                categoria_pai_id: idPai
              })
            });

            if (resposta.ok) {
              cadastradas++;
            } else {
              falhas++;
            }
          } catch {
            falhas++;
          }
        }

        setMensagem(
          `${cadastradas} cadastrada(s), ` +
          `${duplicadas} já existente(s) e ` +
          `${falhas} falha(s).`
        );

        if (falhas === 0) limpar();
      }

      await carregar();

    } catch {
      setMensagem("Erro ao salvar categoria");
    } finally {
      setOcupado(false);
    }
  }

  function editar(categoria) {
    setNome(categoria.nome);
    setPai(categoria.categoria_pai_id || "");
    setPais([]);
    setIdEdicao(categoria.id);
    setMensagem("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function excluir(ids) {
    if (ocupado) return;

    const lista = categorias
      .filter(c =>
        ids.includes(c.id) && c.id !== 1 && c.id !== 2
      )
      .sort((a, b) =>
        caminhoCategoria(b, categorias).split(" / ").length -
        caminhoCategoria(a, categorias).split(" / ").length
      );

    if (!lista.length) return;

    if (!window.confirm(
      `Deseja excluir ${lista.length} categoria(s) selecionada(s)?`
    )) return;

    setOcupado(true);

    const excluidas = [];
    const erros = [];

    try {
      for (const categoria of lista) {
        try {
          const resposta = await fetch(
            `${url}/${categoria.id}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          if (resposta.ok) {
            excluidas.push(categoria.id);
          } else {
            const dados = await resposta.json();

            erros.push(
              `${caminhoCategoria(categoria, categorias)}: ` +
              (dados.mensagem || "Erro ao excluir")
            );
          }
        } catch {
          erros.push(
            `${categoria.nome}: Erro ao excluir`
          );
        }
      }

      setSelecionadas(anteriores =>
        anteriores.filter(id => !excluidas.includes(id))
      );

      setPais(anteriores =>
        anteriores.filter(id => !excluidas.includes(id))
      );

      if (excluidas.includes(idEdicao)) {
        limpar();
      }

      const resultado =
        `${excluidas.length} categoria(s) excluída(s).\n` +
        `${erros.length} falha(s).\n\n` +
        erros.join("\n");

      setMensagem(resultado);

      await carregar();

      alert(resultado);

    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="admin-secao">
      <h2>Gerenciar categorias</h2>

      <form onSubmit={salvar}>
        <label>Nome</label>

        <input
          required
          maxLength={100}
          value={nome}
          onChange={e => setNome(e.target.value)}
        />

        {idEdicao ? (
          <>
            <label>Categoria pai</label>

            <select
              value={pai}
              onChange={e => setPai(e.target.value)}
            >
              <option value="">Nenhuma</option>

              {categorias
                .filter(c => c.id !== idEdicao)
                .map(c => (
                  <option key={c.id} value={c.id}>
                    {caminhoCategoria(c, categorias)}
                  </option>
                ))}
            </select>
          </>
        ) : (
          <>
            <label>Categorias pais</label>

            <div className="acoes-categorias">
              <button
                type="button"
                onClick={() => selecionarInstituicao(1)}
              >
                Selecionar áreas do SESI
              </button>

              <button
                type="button"
                onClick={() => selecionarInstituicao(2)}
              >
                Selecionar unidades do SENAI
              </button>

              <button
                type="button"
                onClick={() => setPais([])}
              >
                Limpar seleção
              </button>
            </div>

            <input
              placeholder="Pesquisar categoria pai..."
              value={pesquisaPais}
              onChange={e => setPesquisaPais(e.target.value)}
            />

            <div className="lista-categorias-pais">
              {paisFiltrados.map(c => (
                <label
                  className="opcao-categoria"
                  key={c.id}
                >
                  <input
                    type="checkbox"
                    checked={pais.includes(c.id)}
                    onChange={() => selecionarPai(c.id)}
                  />

                  <span>
                    {caminhoCategoria(c, categorias)}
                  </span>
                </label>
              ))}
            </div>

            <p>
              {pais.length} categoria(s) pai selecionada(s)
            </p>
          </>
        )}

        <button type="submit" disabled={ocupado}>
          {ocupado
            ? "Processando..."
            : idEdicao
              ? "Salvar alterações"
              : "Cadastrar"}
        </button>

        {idEdicao && (
          <button type="button" onClick={limpar}>
            Cancelar edição
          </button>
        )}
      </form>

      <p className="admin-mensagem">{mensagem}</p>

      <h3>Categorias cadastradas</h3>

      <div className="admin-filtros">
        <input
          placeholder="Pesquisar categorias..."
          value={pesquisa}
          onChange={e => setPesquisa(e.target.value)}
        />
      </div>

      <div className="acoes-categorias">
        <button
          type="button"
          onClick={selecionarTodas}
        >
          Selecionar resultados
        </button>

        <button
          type="button"
          onClick={() => setSelecionadas([])}
        >
          Limpar seleção
        </button>

        <button
          type="button"
          className="botao-excluir"
          disabled={!selecionadas.length || ocupado}
          onClick={() => excluir(selecionadas)}
        >
          Excluir selecionadas ({selecionadas.length})
        </button>
      </div>

      <p>
        {categoriasFiltradas.length} categoria(s) encontrada(s)
      </p>

      {categoriasFiltradas.map(c => (
        <div className="admin-item" key={c.id}>
          <label className="opcao-categoria">
            {c.id !== 1 && c.id !== 2 && (
              <input
                type="checkbox"
                checked={selecionadas.includes(c.id)}
                onChange={() => selecionarCategoria(c.id)}
              />
            )}

            <span>
              {caminhoCategoria(c, categorias)}
            </span>
          </label>

          {c.id !== 1 && c.id !== 2 && (
            <div>
              <button
                disabled={ocupado}
                onClick={() => editar(c)}
              >
                Editar
              </button>

              <button
                disabled={ocupado}
                onClick={() => excluir([c.id])}
              >
                Excluir
              </button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

export default GerenciarCategorias;