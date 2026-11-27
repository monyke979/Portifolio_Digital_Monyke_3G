import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import Categoria from "../src/models/categoriaModel.js";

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

describe("Testes de categorias", () => {

  test("Deve listar as categorias", async () => {
    vi.spyOn(Categoria, "findAll").mockResolvedValue([
      { id: 1, nome: "SESI" },
      { id: 2, nome: "SENAI" }
    ]);

    const resposta = await request(app)
      .get("/api/categorias");

    expect(resposta.status).toBe(200);
    expect(resposta.body).toHaveLength(2);
  });

  test("Deve impedir cadastro sem token", async () => {
    const resposta = await request(app)
      .post("/api/categorias")
      .send({
        nome: "Categoria Teste"
      });

    expect(resposta.status).toBe(401);
  });

  test("Deve impedir cadastro sem nome", async () => {
    const resposta = await request(app)
      .post("/api/categorias")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(resposta.status).toBe(400);
  });

  test("Deve impedir exclusão da categoria SESI", async () => {
    vi.spyOn(Categoria, "findByPk").mockResolvedValue({
      id: 1,
      nome: "SESI"
    });

    const resposta = await request(app)
      .delete("/api/categorias/1")
      .set("Authorization", `Bearer ${token}`);

    expect(resposta.status).toBe(400);
  });

});