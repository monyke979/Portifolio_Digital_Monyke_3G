import { useState } from "react";
import GerenciarCategorias from "./GerenciarCategorias";
import GerenciarConteudos from "./GerenciarConteudos";
import "./Admin.css";

function Admin({ token, sair }) {
  const [secao, setSecao] = useState("categorias");

  return (
    <div className="admin-pagina">
      <header className="admin-cabecalho">
        <h2>Área administrativa</h2>
        <button onClick={sair}>Sair</button>
      </header>

      <div className="admin-menu">
        <button onClick={() => setSecao("categorias")}>
          Gerenciar categorias
        </button>

        <button onClick={() => setSecao("conteudos")}>
          Gerenciar conteúdos
        </button>
      </div>

      {secao === "categorias" ? (
        <GerenciarCategorias token={token} />
      ) : (
        <GerenciarConteudos token={token} />
      )}
    </div>
  );
}

export default Admin;