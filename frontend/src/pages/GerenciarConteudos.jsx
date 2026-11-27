import { useState, useEffect, useRef } from "react";
import { caminhoCategoria } from "../utils/categorias";

function GerenciarConteudos({ token }) {
  const [conteudos, setConteudos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [imagem, setImagem] = useState(null);
  const [idEdicao, setIdEdicao] = useState(null);
  const [mensagem, setMensagem] = useState("");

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
    } catch (erro) {
      setMensagem("Erro ao carregar dados");
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function limparFormulario() {
    setTitulo("");
    setDescricao("");
    setCategoriaId("");
    setImagem(null);
    if (campoImagem.current) campoImagem.current.value = "";
    setIdEdicao(null);
  }

  async function salvar(evento) {
    evento.preventDefault();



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
            titulo,
            descricao,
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

      if (imagem) {
        const formulario = new FormData();
        formulario.append("imagem", imagem);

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

        if (!respostaImagem.ok) {
          setMensagem(
            "Conteúdo salvo, mas houve erro na imagem"
          );
          carregarDados();
          return;
        }
      }

      setMensagem("Conteúdo salvo com sucesso!");
      limparFormulario();

      carregarDados();

    } catch (erro) {
      setMensagem("Erro ao salvar conteúdo");
    }
  }

  function editar(conteudo) {
    setTitulo(conteudo.titulo);
    setDescricao(conteudo.descricao);
    setCategoriaId(conteudo.categoria_id);
    setIdEdicao(conteudo.id);
    setImagem(null);
    if (campoImagem.current) campoImagem.current.value = "";
  }

  async function excluirImagem(imagemId) {
    if (!window.confirm("Deseja excluir esta imagem?")) return;

    try {
      const resposta = await fetch(`${url}/${idEdicao}/imagens/${imagemId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!resposta.ok) {
        const dados = await resposta.json();
        setMensagem(dados.mensagem);
        return;
      }
      setMensagem("Imagem excluída!");
      carregarDados();
    } catch (erro) {
      setMensagem("Erro ao excluir imagem");
    }
  }

  async function excluir(id) {
    if (!window.confirm("Deseja excluir este conteúdo?")) {
      return;
    }

    try {
      const resposta = await fetch(`${url}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (resposta.ok) {
        setMensagem("Conteúdo excluído!");
        limparFormulario();
        carregarDados();
      } else {
        const dados = await resposta.json();
        setMensagem(dados.mensagem);
      }
    } catch (erro) {
      setMensagem("Erro ao excluir conteúdo");
    }
  }

  return (
    <section className="admin-secao">
      <h2>Gerenciar conteúdos</h2>

      <form onSubmit={salvar}>
        <label>Título</label>

        <input
          maxLength={150}
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
        />

        <label>Descrição</label>

        <textarea
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          required
        />

        <label>Categoria</label>

        <select
          value={categoriaId}
          onChange={(e) => setCategoriaId(e.target.value)}
          required
        >
          <option value="">Selecione uma categoria</option>

          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
            {caminhoCategoria(categoria, categorias)}
            </option>
          ))}
        </select>

        {idEdicao && (
          <div className="admin-imagens">
            {conteudos.find(c => c.id === idEdicao)?.imagens?.map(img => (
              <div key={img.id}>
                <img src={`http://localhost:3333${img.caminho}`} alt="Imagem do conteúdo" />
                <button type="button" onClick={() => excluirImagem(img.id)}>
                  Excluir imagem
                </button>
              </div>
            ))}
          </div>
        )}

        <label>Adicionar imagem</label>

        <input
          ref={campoImagem}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setImagem(e.target.files[0])}
        />

        <button type="submit">
          {idEdicao ? "Salvar alterações" : "Cadastrar"}
        </button>

        {idEdicao && (
          <button type="button" onClick={limparFormulario}>
            Cancelar edição
          </button>
        )}
      </form>

      <p>{mensagem}</p>

      <h3>Conteúdos cadastrados</h3>

      {conteudos.map((conteudo) => (
        <div className="admin-item" key={conteudo.id}>
          <span>{conteudo.titulo} — {caminhoCategoria(categorias.find(c => c.id === conteudo.categoria_id), categorias)}</span>

          <div>
            <button onClick={() => editar(conteudo)}>
              Editar
            </button>

            <button onClick={() => excluir(conteudo.id)}>
              Excluir
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}

export default GerenciarConteudos;