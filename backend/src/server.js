
import app from "./app.js";
import { conn } from "./config/conn.js";
import { Usuario, Categoria, Conteudo, Imagem } from "./models/index.js";

const PORT = 3333;

async function iniciarServidor() {
  try {
    await conn.authenticate();
    console.log("Conexão com MySQL realizada com sucesso!");

    await Usuario.sync();
    await Categoria.sync();
    await Conteudo.sync();
    await Imagem.sync();

    app.listen(PORT, () => {
      console.log(`Servidor iniciado em http://localhost:${PORT}`);
    });

  } catch (erro) {
    console.log("Erro ao iniciar servidor:", erro.message);
  }
}

iniciarServidor();
