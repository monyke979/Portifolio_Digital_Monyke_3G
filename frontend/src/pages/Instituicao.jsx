import { useState, useEffect } from "react";
import "./Sesi.css";

function Instituicao({ nome, categoriaRaiz }) {
  const [categorias, setCategorias] = useState([]);
  const [conteudos, setConteudos] = useState([]);
  const [selecionada, setSelecionada] = useState(categoriaRaiz);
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

      } catch (erro) {
        setErro("Não foi possível carregar os dados.");
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  const categoriaAtual = categorias.find(
    (categoria) => categoria.id === selecionada
  );

  const subcategorias = categorias.filter(
    (categoria) => categoria.categoria_pai_id === selecionada
  );

  const bimestres = subcategorias.filter(
    (categoria) => categoria.nome.includes("Bimestre")
  );

  const secoesAnuais = subcategorias.filter(
    (categoria) => !categoria.nome.includes("Bimestre")
  );

  const trabalhos = conteudos.filter(
    (conteudo) => conteudo.categoria_id === selecionada
  );

  const ehAreaSesi =
    nome === "SESI" &&
    categoriaAtual?.categoria_pai_id === categoriaRaiz;

  function exibirCategorias(lista, textoBotao) {
    return (
      <div className="areas">
        {lista.map((categoria) => (
          <div className="card-area" key={categoria.id}>
            <h2>{categoria.nome}</h2>

            <button
              type="button"
              onClick={() => setSelecionada(categoria.id)}
            >
              {textoBotao} →
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (carregando) {
    return <p>Carregando...</p>;
  }

  if (erro) {
    return <p>{erro}</p>;
  }

  return (
    <section className="pagina-sesi">

      {selecionada !== categoriaRaiz && (
        <button
          className="botao-voltar"
          type="button"
          onClick={() =>
            setSelecionada(
              categoriaAtual?.categoria_pai_id ?? categoriaRaiz
            )
          }
        >
          ← Voltar
        </button>
      )}

      <h1>
        {selecionada === categoriaRaiz
          ? `Minha trajetória no ${nome}`
          : categoriaAtual?.nome}
      </h1>

      {selecionada === categoriaRaiz && (
        <p>
          Explore minhas atividades e aprendizados
          {nome === "SESI"
            ? " em cada área do conhecimento."
            : " em cada unidade curricular."}
        </p>
      )}

      {ehAreaSesi ? (
        <>
          <p>
            Escolha um bimestre ou uma seção anual
            para explorar os conteúdos.
          </p>

          <h2 className="titulo-grupo">Bimestres</h2>

          {exibirCategorias(bimestres, "Explorar bimestre")}

          <h2 className="titulo-grupo">Seções anuais</h2>

          {exibirCategorias(secoesAnuais, "Explorar seção")}
        </>
      ) : (
        exibirCategorias(
          subcategorias,
          selecionada === categoriaRaiz
            ? nome === "SESI"
              ? "Explorar área"
              : "Explorar unidade"
            : "Explorar seção"
        )
      )}

      <div className="trabalhos">
        {trabalhos.map((conteudo) => (
          <article className="card-trabalho" key={conteudo.id}>
            <h2>{conteudo.titulo}</h2>
            <p>{conteudo.descricao}</p>

            <div className="imagens-trabalho">
              {(conteudo.imagens ?? []).map((imagem) => (
                <img
                  key={imagem.id}
                  src={`http://localhost:3333${imagem.caminho}`}
                  alt={conteudo.titulo}
                />
              ))}
            </div>
          </article>
        ))}
      </div>

      {subcategorias.length === 0 && trabalhos.length === 0 && (
        <p>Nenhum conteúdo cadastrado nesta seção.</p>
      )}

    </section>
  );
}

export default Instituicao;