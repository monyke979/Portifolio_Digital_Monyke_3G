import { describe, test, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import Login from "../src/pages/Login.jsx";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Testes da página de login", () => {

  test("Deve exibir o formulário de login", () => {
    render(<Login onLogin={vi.fn()} voltar={vi.fn()} />);

    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("Senha")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Entrar" })
    ).toBeInTheDocument();
  });

  test("Deve realizar login com sucesso", async () => {
    const onLogin = vi.fn();

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ token: "token-teste" })
    }));

    const { container } = render(
      <Login onLogin={onLogin} voltar={vi.fn()} />
    );

    fireEvent.change(
      container.querySelector('input[type="email"]'),
      { target: { value: "teste@exemplo.com" } }
    );

    fireEvent.change(
      container.querySelector('input[type="password"]'),
      { target: { value: "senhaTeste" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Entrar" })
    );

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith("token-teste");
    });
  });

  test("Deve exibir mensagem de login inválido", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        mensagem: "Credenciais inválidas"
      })
    }));

    const { container } = render(
      <Login onLogin={vi.fn()} voltar={vi.fn()} />
    );

    fireEvent.change(
      container.querySelector('input[type="email"]'),
      { target: { value: "teste@exemplo.com" } }
    );

    fireEvent.change(
      container.querySelector('input[type="password"]'),
      { target: { value: "senhaErrada" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Entrar" })
    );

    expect(
      await screen.findByText("Credenciais inválidas")
    ).toBeInTheDocument();
  });

});