import { describe, test, expect, vi, afterEach } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../src/app.js";
import Usuario from "../src/models/usuarioModel.js";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Testes de autenticação", () => {

  test("Deve realizar login com dados válidos", async () => {
    vi.stubEnv("JWT_SECRET", "chave-apenas-para-testes");

    const senha = await bcrypt.hash("senhaTeste", 10);

    vi.spyOn(Usuario, "findOne").mockResolvedValue({
      id: 1,
      email: "teste@exemplo.com",
      senha: senha
    });

    const resposta = await request(app)
      .post("/api/login")
      .send({
        email: "teste@exemplo.com",
        senha: "senhaTeste"
      });

    expect(resposta.status).toBe(200);
    expect(resposta.body.token).toBeDefined();
  });

  test("Deve retornar erro ao informar dados inválidos", async () => {
    vi.spyOn(Usuario, "findOne").mockResolvedValue(null);

    const resposta = await request(app)
      .post("/api/login")
      .send({
        email: "teste@exemplo.com",
        senha: "senhaErrada"
      });

    expect(resposta.status).toBe(401);
  });

  test("Deve retornar erro quando os campos estão vazios", async () => {
    const resposta = await request(app)
      .post("/api/login")
      .send({});

    expect(resposta.status).toBe(400);
  });

});