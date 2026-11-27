import { useState, useEffect } from "react";
import { caminhoCategoria } from "../utils/categorias";

function GerenciarCategorias({ token }) {
  const [categorias, setCategorias] = useState([]);
  const [nome, setNome] = useState("");
  const [pai, setPai] = useState("");
  const [idEdicao, setIdEdicao] = useState(null);
  const [mensagem, setMensagem] = useState("");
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

  useEffect(() => { carregar(); }, []);

  function limpar() {
    setNome("");
    setPai("");
    setIdEdicao(null);
  }

  async function salvar(evento) {
    evento.preventDefault();
    try {
      const resposta = await fetch(idEdicao ? `${url}/${idEdicao}` : url, {
        method: idEdicao ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nome, categoria_pai_id: pai ? Number(pai) : null })
      });
      const dados = await resposta.json();
      if (!resposta.ok) return setMensagem(dados.mensagem);
      setMensagem("Categoria salva!");
      limpar();
      carregar();
    } catch {
      setMensagem("Erro ao salvar categoria");
    }
  }

  function editar(categoria) {
    setNome(categoria.nome);
    setPai(categoria.categoria_pai_id || "");
    setIdEdicao(categoria.id);
  }

  async function excluir(id) {
    if (!window.confirm("Excluir categoria?")) return;
    try {
      const resposta = await fetch(`${url}/${id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` }
      });
      if (!resposta.ok) return setMensagem((await resposta.json()).mensagem);
      setMensagem("Categoria excluída!");
      limpar();
      carregar();
    } catch {
      setMensagem("Erro ao excluir categoria");
    }
  }

  return (
    <section className="admin-secao">
      <h2>Gerenciar categorias</h2>
      <form onSubmit={salvar}>
        <label>Nome</label>
        <input required maxLength={100} value={nome} onChange={e => setNome(e.target.value)} />
        <label>Categoria pai</label>
        <select value={pai} onChange={e => setPai(e.target.value)}>
          <option value="">Nenhuma</option>
          {categorias.filter(c => c.id !== idEdicao).map(c => (
            <option key={c.id} value={c.id}>{caminhoCategoria(c, categorias)}</option>
          ))}
        </select>
        <button>{idEdicao ? "Salvar alterações" : "Cadastrar"}</button>
        {idEdicao && <button type="button" onClick={limpar}>Cancelar</button>}
      </form>
      <p>{mensagem}</p>
      <h3>Categorias cadastradas</h3>
      {categorias.map(c => (
        <div className="admin-item" key={c.id}>
          <span>{caminhoCategoria(c, categorias)}</span>
          {c.id !== 1 && c.id !== 2 && <div>
            <button onClick={() => editar(c)}>Editar</button>
            <button onClick={() => excluir(c.id)}>Excluir</button>
          </div>}
        </div>
      ))}
    </section>
  );
}
export default GerenciarCategorias;
