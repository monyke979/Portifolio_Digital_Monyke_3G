import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "../src/App.jsx";

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());

  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
    ok: true,
    json: async () => []
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Testes da página inicial", () => {

  test("Deve exibir o título do portfólio", () => {
    render(<App />);

    expect(
      screen.getByText("Meu Portfólio Acadêmico")
    ).toBeInTheDocument();
  });

  test("Deve navegar para a página do SESI", async () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole("button", { name: /Explorar SESI/i })
    );

    expect(
      await screen.findByText("Minha trajetória no SESI")
    ).toBeInTheDocument();
  });

  test("Deve navegar para a página do SENAI", async () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole("button", { name: /Explorar SENAI/i })
    );

    expect(
      await screen.findByText("Minha trajetória no SENAI")
    ).toBeInTheDocument();
  });

  test("Deve navegar para a página de login", () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole("button", { name: "Administrador" })
    );

    expect(
      screen.getByText("Área administrativa")
    ).toBeInTheDocument();
  });

});