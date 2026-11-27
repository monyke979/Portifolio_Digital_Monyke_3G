import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import Admin from "../src/pages/Admin.jsx";

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => []
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Testes do painel administrativo", () => {

  test("Deve exibir o gerenciamento de categorias", async () => {
    render(<Admin token="token-teste" sair={vi.fn()} />);

    expect(
      await screen.findByRole("heading", {
        name: "Gerenciar categorias"
      })
    ).toBeInTheDocument();
  });

  test("Deve navegar para o gerenciamento de conteúdos", async () => {
    render(<Admin token="token-teste" sair={vi.fn()} />);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Gerenciar conteúdos"
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Gerenciar conteúdos"
      })
    ).toBeInTheDocument();
  });

  test("Deve permitir sair do painel administrativo", () => {
    const sair = vi.fn();

    render(<Admin token="token-teste" sair={sair} />);

    fireEvent.click(
      screen.getByRole("button", { name: "Sair" })
    );

    expect(sair).toHaveBeenCalled();
  });

});