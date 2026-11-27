import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import Conteudo from "../src/models/conteudoModel.js";
import Categoria from "../src/models/categoriaModel.js";
import Usuario from "../src/models/usuarioModel.js";

let token;

beforeEach(() => {
  vi.stubEnv("JWT_SECRET", "chave-apenas-para-testes");

  token = jwt.sign(
    { id: 1 },
    process.env.JWT_SECRET
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("Testes de conteúdos", () => {

  test("Deve listar os conteúdos", async () => {
    vi.spyOn(Conteudo, "findAll").mockResolvedValue([
      {
        id: 1,
        titulo: "Trabalho Teste",
        descricao: "Descrição do trabalho",
        imagens: []
      }
    ]);

    const resposta = await request(app)
      .get("/api/conteudos");

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveLength(1);
  });

  test("Deve cadastrar um conteúdo", async () => {
    vi.spyOn(Categoria, "findByPk").mockResolvedValue({
      id: 3
    });

    vi.spyOn(Usuario, "findByPk").mockResolvedValue({
      id: 1
    });

    vi.spyOn(Conteudo, "create").mockResolvedValue({
      id: 1,
      titulo: "Trabalho Teste",
      descricao: "Descrição do trabalho",
      categoria_id: 3,
      usuario_id: 1
    });

    const resposta = await request(app)
      .post("/api/conteudos")
      .set("Authorization", `Bearer ${token}`)
      .send({
        titulo: "Trabalho Teste",
        descricao: "Descrição do trabalho",
        categoria_id: 3
      });

    expect(resposta.status).toBe(201);
    expect(resposta.body.titulo).toBe("Trabalho Teste");
  });

  test("Deve impedir cadastro com campos vazios", async () => {
    const resposta = await request(app)
      .post("/api/conteudos")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(resposta.status).toBe(400);
  });

  test("Deve retornar erro para conteúdo inexistente", async () => {
    vi.spyOn(Conteudo, "findByPk").mockResolvedValue(null);

    const resposta = await request(app)
      .get("/api/conteudos/999");

    expect(resposta.status).toBe(404);
  });

});