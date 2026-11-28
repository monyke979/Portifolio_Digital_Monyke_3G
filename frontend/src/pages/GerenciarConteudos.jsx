import { useState, useEffect, useRef } from "react";
import { caminhoCategoria } from "../utils/categorias";
import SelecionarCategoria from "./SelecionarCategoria";

function GerenciarConteudos({ token }) {
  const [conteudos, setConteudos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [imagens, setImagens] = useState([]);
  const [idEdicao, setIdEdicao] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [pesquisa, setPesquisa] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [selecionados, setSelecionados] = useState([]);
  const [ocupado, setOcupado] = useState(false);
  const [manterCategoria, setManterCategoria] = useState(true);

  const campoImagem = useRef(null);
  const url = "http://localhost:3333/api/conteudos";

  async function carregarDados() {
    try {
      const respostaConteudos = await fetch(url);

      const respostaCategorias = await fetch(
        "http://localhost:3333/api/categorias"
      );

      if (!respostaConteudos.ok || !respostaCategorias.ok) {
        throw new Error();
      }

      setConteudos(await respostaConteudos.json());
      setCategorias(await respostaCategorias.json());

    } catch {
      setMensagem("Erro ao carregar dados");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function limparFormulario(preservarCategoria = false) {
    setTitulo("");
    setDescricao("");
    setImagens([]);
    setIdEdicao(null);

    if (!preservarCategoria) {
      setCategoriaId("");
    }

    if (campoImagem.current) {
      campoImagem.current.value = "";
    }
  }

  function selecionarConteudo(id) {
    setSelecionados(anteriores =>
      anteriores.includes(id)
        ? anteriores.filter(c => c !== id)
        : [...anteriores, id]
    );
  }

  function pertenceCategoria(id, filtro) {
    let atual = categorias.find(c => c.id === id);
    const visitadas = new Set();

    while (atual && !visitadas.has(atual.id)) {
      if (atual.id === Number(filtro)) {
        return true;
      }

      visitadas.add(atual.id);

      atual = categorias.find(
        c => c.id === atual.categoria_pai_id
      );
    }

    return false;
  }

  const conteudosFiltrados = conteudos.filter(c => {
    const texto = `${c.titulo} ${c.descricao}`.toLowerCase();

    return (
      texto.includes(pesquisa.toLowerCase()) &&
      (
        !filtroCategoria ||
        pertenceCategoria(c.categoria_id, filtroCategoria)
      )
    );
  });

  function selecionarTodos() {
    setSelecionados(conteudosFiltrados.map(c => c.id));
  }

  async function salvar(evento) {
    evento.preventDefault();

    if (ocupado) return;

    if (!titulo.trim() || !descricao.trim() || !categoriaId) {
      setMensagem("Preencha todos os campos obrigatórios");
      return;
    }

    const possuiSubcategorias = categorias.some(
      c => c.categoria_pai_id === Number(categoriaId)
    );

    if (possuiSubcategorias) {
      setMensagem("Selecione uma seção final para cadastrar.");
      return;
    }

    setOcupado(true);
    setMensagem("");

    try {
      const resposta = await fetch(
        idEdicao ? `${url}/${idEdicao}` : url,
        {
          method: idEdicao ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            titulo: titulo.trim(),
            descricao: descricao.trim(),
            categoria_id: Number(categoriaId)
          })
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        setMensagem(dados.mensagem);
        return;
      }

      const idConteudo = dados.id || idEdicao;

      setIdEdicao(idConteudo);

      let enviadas = 0;
      const imagensComErro = [];

      for (const imagem of imagens) {
        const formulario = new FormData();

        formulario.append("imagem", imagem);

        try {
          const respostaImagem = await fetch(
            `${url}/${idConteudo}/imagens`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`
              },
              body: formulario
            }
          );

          if (respostaImagem.ok) {
            enviadas++;
          } else {
            imagensComErro.push(imagem);
          }

        } catch {
          imagensComErro.push(imagem);
        }
      }

      if (imagensComErro.length) {
        setImagens(imagensComErro);

        if (campoImagem.current) {
          campoImagem.current.value = "";
        }

        setMensagem(
          `Conteúdo salvo. ${enviadas} imagem(ns) enviada(s) ` +
          `e ${imagensComErro.length} com erro. ` +
          "Salve novamente para reenviar as restantes."
        );

      } else {
        setMensagem("Conteúdo salvo com sucesso!");

        limparFormulario(manterCategoria);
      }

      await carregarDados();

    } catch {
      setMensagem("Erro ao salvar conteúdo");
    } finally {
      setOcupado(false);
    }
  }

  function editar(conteudo) {
    setTitulo(conteudo.titulo);
    setDescricao(conteudo.descricao);
    setCategoriaId(conteudo.categoria_id);
    setIdEdicao(conteudo.id);
    setImagens([]);
    setMensagem("");

    if (campoImagem.current) {
      campoImagem.current.value = "";
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function excluirImagem(imagemId) {
    if (ocupado) return;

    if (!window.confirm("Deseja excluir esta imagem?")) {
      return;
    }

    setOcupado(true);

    try {
      const resposta = await fetch(
        `${url}/${idEdicao}/imagens/${imagemId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!resposta.ok) {
        const dados = await resposta.json();
        alert(dados.mensagem || "Erro ao excluir imagem");
        return;
      }

      setMensagem("Imagem excluída!");
      await carregarDados();

    } catch {
      alert("Erro ao excluir imagem");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir(ids) {
    if (ocupado || !ids.length) return;

    if (!window.confirm(
      `Deseja excluir ${ids.length} conteúdo(s)?`
    )) return;

    setOcupado(true);

    const excluidos = [];
    const erros = [];

    try {
      for (const id of ids) {
        const conteudo = conteudos.find(c => c.id === id);

        try {
          const resposta = await fetch(`${url}/${id}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          if (resposta.ok) {
            excluidos.push(id);
          } else {
            const dados = await resposta.json();

            erros.push(
              `${conteudo?.titulo || id}: ${dados.mensagem}`
            );
          }

        } catch {
          erros.push(`${conteudo?.titulo || id}: Erro ao excluir`);
        }
      }

      setSelecionados(anteriores =>
        anteriores.filter(id => !excluidos.includes(id))
      );

      if (excluidos.includes(idEdicao)) {
        limparFormulario();
      }

      const resultado =
        `${excluidos.length} conteúdo(s) excluído(s).\n` +
        `${erros.length} falha(s).\n` +
        erros.join("\n");

      setMensagem(resultado);

      await carregarDados();

      alert(resultado);

    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="admin-secao">
      <h2>Gerenciar conteúdos</h2>

      <form onSubmit={salvar}>
        <fieldset disabled={ocupado} className="admin-formulario">

          <h3>Local da atividade</h3>

          <SelecionarCategoria
            categorias={categorias}
            valor={categoriaId}
            onChange={setCategoriaId}
          />

          <label className="opcao-categoria">
            <input
              type="checkbox"
              checked={manterCategoria}
              onChange={e =>
                setManterCategoria(e.target.checked)
              }
            />
            <span>Manter categoria após cadastrar</span>
          </label>

          <h3>Informações da atividade</h3>

          <label>Título</label>

          <input
            maxLength={150}
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            required
          />

          <label>Descrição</label>

          <textarea
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            required
          />

          {idEdicao && (
            <div className="admin-imagens">
              {conteudos
                .find(c => c.id === idEdicao)
                ?.imagens?.map(img => (
                  <div key={img.id}>
                    <img
                      src={`http://localhost:3333${img.caminho}`}
                      alt="Imagem do conteúdo"
                    />

                    <button
                      type="button"
                      onClick={() => excluirImagem(img.id)}
                    >
                      Excluir imagem
                    </button>
                  </div>
                ))}
            </div>
          )}

          <label>Adicionar imagens</label>

          <input
            ref={campoImagem}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={e => {
              const arquivos = Array.from(e.target.files);

              const validos = arquivos.filter(arquivo =>
                ["image/jpeg", "image/png", "image/webp"]
                  .includes(arquivo.type) &&
                arquivo.size <= 5 * 1024 * 1024
              );

              if (validos.length !== arquivos.length) {
                alert("Selecione imagens JPG, PNG ou WebP de até 5 MB.");
              }

              setImagens(validos);
              e.target.value = "";
            }}
          />

          <p>{imagens.length} imagem(ns) selecionada(s)</p>

          {imagens.map((imagem, indice) => (
            <div className="admin-arquivo" key={indice}>
              <span>{imagem.name}</span>

              <button
                type="button"
                onClick={() =>
                  setImagens(anteriores =>
                    anteriores.filter((_, i) => i !== indice)
                  )
                }
              >
                Remover
              </button>
            </div>
          ))}

          <button type="submit">
            {ocupado
              ? "Processando..."
              : idEdicao
                ? "Salvar alterações"
                : "Cadastrar"}
          </button>

          {idEdicao && (
            <button
              type="button"
              onClick={() => limparFormulario()}
            >
              Cancelar edição
            </button>
          )}

        </fieldset>
      </form>

      <p className="admin-mensagem">{mensagem}</p>

      <h3>Conteúdos cadastrados</h3>

      <div className="admin-filtro-conteudos">
        <h4>Filtrar por categoria</h4>

        <SelecionarCategoria
          categorias={categorias}
          valor={filtroCategoria}
          onChange={valor => {
            setFiltroCategoria(valor);
            setSelecionados([]);
          }}
        />

        <button
          type="button"
          onClick={() => {
            setFiltroCategoria("");
            setPesquisa("");
            setSelecionados([]);
          }}
        >
          Limpar filtros
        </button>

        <input
          placeholder="Pesquisar atividade..."
          value={pesquisa}
          onChange={e => {
            setPesquisa(e.target.value);
            setSelecionados([]);
          }}
        />
      </div>

      <div className="acoes-categorias">
        <button
          type="button"
          disabled={ocupado}
          onClick={selecionarTodos}
        >
          Selecionar resultados
        </button>

        <button
          type="button"
          onClick={() => setSelecionados([])}
        >
          Limpar seleção
        </button>

        <button
          type="button"
          className="botao-excluir"
          disabled={!selecionados.length || ocupado}
          onClick={() => excluir(selecionados)}
        >
          Excluir selecionados ({selecionados.length})
        </button>
      </div>

      <p>{conteudosFiltrados.length} conteúdo(s) encontrado(s)</p>

      {conteudosFiltrados.map(conteudo => (
        <div className="admin-item" key={conteudo.id}>

          <label className="opcao-categoria">
            <input
              type="checkbox"
              checked={selecionados.includes(conteudo.id)}
              onChange={() => selecionarConteudo(conteudo.id)}
            />

            <span>
              <strong>{conteudo.titulo}</strong>

              <small className="admin-caminho">
                {caminhoCategoria(
                  categorias.find(
                    c => c.id === conteudo.categoria_id
                  ),
                  categorias
                )}
              </small>
            </span>
          </label>

          <div>
            <button
              disabled={ocupado}
              onClick={() => editar(conteudo)}
            >
              Editar
            </button>

            <button
              disabled={ocupado}
              onClick={() => excluir([conteudo.id])}
            >
              Excluir
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}

export default GerenciarConteudos;