import { useState } from "react";
import "./login.css";

function Login({ onLogin, voltar }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");

  async function entrar(evento) {
    evento.preventDefault();

    try {
      const resposta = await fetch(
        "http://localhost:3333/api/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, senha })
        }
      );

      const dados = await resposta.json();

      if (resposta.ok) {
        onLogin(dados.token);
      } else {
        setMensagem(dados.mensagem);
      }
    } catch (erro) {
      setMensagem("Erro ao conectar com o servidor");
    }
  }

  return (
    <div className="login-pagina">
      <form className="login-form" onSubmit={entrar}>
        <h2>Área administrativa</h2>
        <p>Entre para gerenciar seu portfólio.</p>

        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Senha</label>
        <input
          type="password"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
        />

        <button type="submit">Entrar</button>

        <p>{mensagem}</p>

        <button type="button" onClick={voltar}>
          Voltar ao início
        </button>
      </form>
    </div>
  );
}

export default Login;