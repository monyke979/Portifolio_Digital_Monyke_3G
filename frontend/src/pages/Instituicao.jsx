import { useState, useEffect } from "react";
import "./Sesi.css";

function Instituicao({ nome, categoriaRaiz }) {
  const [categorias, setCategorias] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [areaId, setAreaId] = useState("");
  const [periodoId, setPeriodoId] = useState("");
  const [secaoId, setSecaoId] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarDados() {
      try {
        const respostaCategorias = await fetch(
          "http://localhost:3333/api/categorias"
        );

        const respostaConteudos = await fetch(
          "http://localhost:3333/api/conteudos"
        );

        if (!respostaCategorias.ok || !respostaConteudos.ok) {
          throw new Error();
        }

        setCategorias(await respostaCategorias.json());
        setConteudos(await respostaConteudos.json());

      } catch {
        setErro("Não foi possível carregar os dados.");
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  const areas = categorias.filter(
    c => c.categoria_pai_id === categoriaRaiz
  );

  const areaAtual = categorias.find(
    c => c.id === areaId
  );

  const subcategorias = categorias.filter(
    c => c.categoria_pai_id === areaId
  );

  const bimestres = subcategorias
    .filter(c => c.nome.includes("Bimestre"))
    .sort((a, b) => a.nome.localeCompare(b.nome));

  const secoesAnuais = subcategorias.filter(
    c => !c.nome.includes("Bimestre")
  );

  const secoes = nome === "SENAI"
    ? subcategorias
    : periodoId === "anual"
      ? secoesAnuais
      : categorias.filter(
          c => c.categoria_pai_id === periodoId
        );

  const periodoAtual = categorias.find(
    c => c.id === periodoId
  );

  const secaoAtual = categorias.find(
    c => c.id === secaoId
  );

  const trabalhos = conteudos.filter(
    c => c.categoria_id === secaoId
  );

  function escolherArea(id) {
    setAreaId(id);
    setPeriodoId("");
    setSecaoId("");
  }

  function escolherPeriodo(id) {
    setPeriodoId(id);
    setSecaoId("");
  }

  function voltar() {
    if (secaoId) {
      setSecaoId("");
    } else if (periodoId) {
      setPeriodoId("");
    } else {
      escolherArea("");
    }
  }

  if (carregando) {
    return <p>Carregando...</p>;
  }

  if (erro) {
    return <p>{erro}</p>;
  }

  return (
    <section className="pagina-sesi">

      {!areaAtual ? (
        <>
          <div className="introducao-instituicao">
            <span>
              {nome === "SESI"
                ? "ENSINO MÉDIO"
                : "CURSO TÉCNICO EM INFORMÁTICA"}
            </span>

            <h1>Minha trajetória no {nome}</h1>

            <p>
              Conheça os projetos, experiências e aprendizados
              que fazem parte da minha formação acadêmica.
            </p>
          </div>

          <h2 className="titulo-grupo">
            {nome === "SESI"
              ? "Áreas do conhecimento"
              : "Unidades curriculares"}
          </h2>

          <div className="areas">
            {areas.map(area => (
              <article className="card-area" key={area.id}>
                <h2>{area.nome}</h2>


                <button
                  type="button"
                  onClick={() => escolherArea(area.id)}
                >
                  {nome === "SESI"
                    ? "Explorar área"
                    : "Explorar unidade"} →
                </button>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            className="botao-voltar"
            onClick={voltar}
          >
            ← Voltar
          </button>

          <div className="caminho-navegacao">
            <button onClick={() => escolherArea("")}>
              {nome}
            </button>

            <span> / </span>

            <button onClick={() => escolherPeriodo("")}>
              {areaAtual.nome}
            </button>

            {periodoId && (
              <>
                <span> / </span>

                <button onClick={() => setSecaoId("")}>
                  {periodoId === "anual"
                    ? "Seções anuais"
                    : periodoAtual?.nome}
                </button>
              </>
            )}

            {secaoAtual && (
              <span> / {secaoAtual.nome}</span>
            )}
          </div>

          <div className="cabecalho-area">
            <span>MINHA TRAJETÓRIA NO {nome}</span>

            <h1>{areaAtual.nome}</h1>

            <p>
              Atividades, projetos e experiências de aprendizagem.
            </p>
          </div>

          {nome === "SESI" && (
            <div className="painel-navegacao">
              <h2>Período letivo</h2>

              <div className="abas">
                {bimestres.map(bimestre => (
                  <button
                    key={bimestre.id}
                    className={
                      periodoId === bimestre.id ? "ativo" : ""
                    }
                    onClick={() => escolherPeriodo(bimestre.id)}
                  >
                    {bimestre.nome}
                  </button>
                ))}

                {secoesAnuais.length > 0 && (
                  <button
                    className={
                      periodoId === "anual" ? "ativo" : ""
                    }
                    onClick={() => escolherPeriodo("anual")}
                  >
                    Seções anuais
                  </button>
                )}
              </div>
            </div>
          )}

          {(nome === "SENAI" || periodoId) && (
            <div className="painel-navegacao">
              <h2>
                {periodoId === "anual"
                  ? "Seções anuais"
                  : periodoAtual?.nome || "Seções da unidade"}
              </h2>

              <div className="lista-secoes">
                {secoes.map(secao => (
                  <button
                    key={secao.id}
                    className={
                      secaoId === secao.id ? "ativo" : ""
                    }
                    onClick={() => setSecaoId(secao.id)}
                  >
                    {secao.nome}
                  </button>
                ))}
              </div>

              {secoes.length === 0 && (
                <p>Nenhuma seção cadastrada.</p>
              )}
            </div>
          )}

          {secaoAtual && (
            <div className="trabalhos">
              <h2 className="titulo-grupo">
                {secaoAtual.nome}
              </h2>

              {trabalhos.map(conteudo => (
                <article
                  className="card-trabalho"
                  key={conteudo.id}
                >
                  <h2>{conteudo.titulo}</h2>

                  <p>{conteudo.descricao}</p>

                  <div className="imagens-trabalho">
                    {(conteudo.imagens ?? []).map(imagem => (
                      <img
                        key={imagem.id}
                        src={`http://localhost:3333${imagem.caminho}`}
                        alt={conteudo.titulo}
                      />
                    ))}
                  </div>
                </article>
              ))}

              {trabalhos.length === 0 && (
                <div className="card-trabalho">
                  <p>Nenhum conteúdo cadastrado nesta seção.</p>
                </div>
              )}
            </div>
          )}
        </>
      )}

    </section>
  );
}

export default Instituicao;