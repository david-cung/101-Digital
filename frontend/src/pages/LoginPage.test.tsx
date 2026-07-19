import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthProvider } from "../auth/AuthContext";
import { LoginPage } from "./LoginPage";

function renderLogin() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <LoginPage />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("LoginPage", () => {
  it("renders reviewer credentials fields", () => {
    renderLogin();

    expect(
      screen.getByRole("heading", { name: /sign in/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toHaveValue(
      "reviewer@simpleinvoice.local",
    );
    expect(screen.getByLabelText(/password/i)).toHaveValue("Password123!");
  });

  it("shows client validation for missing credentials", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.clear(screen.getByLabelText(/email/i));
    await user.clear(screen.getByLabelText(/password/i));
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      screen.getByText("Email and password are required."),
    ).toBeInTheDocument();
  });
});
