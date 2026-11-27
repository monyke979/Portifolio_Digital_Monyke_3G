import "./App.css";
import { useState } from "react";
import Sesi from "./pages/Sesi";
import Senai from "./pages/Senai";
import Login from "./pages/Login";
import Admin from "./pages/Admin";

function App() {
  const [pagina, setPagina] = useState("inicio");
  const [token, setToken] = useState(null);

  function navegar(destino) {
    setPagina(destino);
    window.scrollTo(0, 0);
  }

  function entrar(tokenRecebido) {
    setToken(tokenRecebido);
    navegar("admin");
  }

  function sair() {
    setToken(null);
    navegar("inicio");
  }

  if (pagina === "login") {
    return (
      <Login
        onLogin={entrar}
        voltar={() => navegar("inicio")}
      />
    );
  }

  if (pagina === "admin" && token) {
    return <Admin token={token} sair={sair} />;
  }

  if (pagina === "sesi" || pagina === "senai") {
    return (
      <div className="pagina">
        <header className="cabecalho">
          <h2>Portfólio | 2026</h2>

          <button
            className="botao"
            onClick={() => navegar("inicio")}
          >
            Voltar para início
          </button>
        </header>

        {pagina === "sesi" ? <Sesi /> : <Senai />}
      </div>
    );
  }

  return (
    <div className="pagina">
      <header className="cabecalho">
        <h2>Portfólio | 2026</h2>

        <nav>
          <a href="#inicio">Início</a>
          <a href="#sobre">Sobre mim</a>
          <a href="#trajetoria">Trajetória</a>

          <button onClick={() => navegar("login")}>
            Administrador
          </button>
        </nav>
      </header>

      <main>
        <section id="inicio" className="apresentacao">
          <div className="texto-apresentacao">
            <p className="destaque">
              ENSINO MÉDIO + TÉCNICO
            </p>

            <h1>Meu Portfólio Acadêmico</h1>

            <p>
              Olá! Sou Monyke, estudante do Ensino Médio
              e do curso técnico em Informática.
              Aqui compartilho os projetos, as experiências
              e os aprendizados que fazem parte da
              minha trajetória acadêmica.
            </p>

            <a href="#trajetoria" className="botao">
              Conheça minha trajetória →
            </a>
          </div>

          <div className="foto">
            <p>Minha foto</p>
          </div>
        </section>

        <section id="sobre" className="sobre">
          <p className="destaque">UM POUCO SOBRE MIM</p>

          <h2>Quem sou eu?</h2>

          <p>
            Sou uma estudante que gosta de aprender coisas
            novas, principalmente na área de tecnologia.
            Também gosto de ler e assistir filmes e séries.
          </p>

          <h3>Meus objetivos</h3>

          <p>
            Concluir minha formação com bons resultados,
            desenvolver minhas habilidades e continuar
            evoluindo tanto na escola quanto na área técnica.
          </p>
        </section>

        <section id="trajetoria" className="trajetoria">
          <p className="destaque">MINHA CAMINHADA</p>

          <h2>Minha trajetória acadêmica</h2>

          <p>
            Dois espaços de aprendizado que fazem parte
            da minha formação.
          </p>

          <div className="instituicoes">
            <div className="card sesi">
              <span>01 / FORMAÇÃO ESCOLAR</span>

              <h3>SESI</h3>

              <p>
                Atividades, reflexões, trabalhos e projetos
                desenvolvidos durante o Ensino Médio.
              </p>

              <button onClick={() => navegar("sesi")}>
                Explorar SESI →
              </button>
            </div>

            <div className="card senai">
              <span>02 / FORMAÇÃO TÉCNICA</span>

              <h3>SENAI</h3>

              <p>
                Projetos, programação e experiências
                adquiridas no curso técnico em Informática.
              </p>

              <button onClick={() => navegar("senai")}>
                Explorar SENAI →
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <p>Portfólio Acadêmico • 2026</p>
      </footer>
    </div>
  );
}

export default App;