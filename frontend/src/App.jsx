import "./App.css";

function App() {
  return (
    <div className="pagina">

      <header className="cabecalho">
        <h2>Portfólio | 2026</h2>

        <nav>
          <a href="#inicio">Início</a>
          <a href="#sobre">Sobre mim</a>
          <a href="#trajetoria">Trajetória</a>
        </nav>
      </header>

      <main>
        <section id="inicio" className="apresentacao">
          <div className="texto-apresentacao">
            <p className="destaque">ENSINO MÉDIO + TÉCNICO</p>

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

              <button type="button">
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

              <button type="button">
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
