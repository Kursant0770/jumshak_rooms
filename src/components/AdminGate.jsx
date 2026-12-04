import { LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const SESSION_KEY = "jumshak-admin-authorized";
const demoPassword = "jumshak-demo";

export default function AdminGate({ children }) {
  const [authorized, setAuthorized] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === "true",
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const expectedPassword =
      import.meta.env.VITE_ADMIN_PASSWORD || demoPassword;
    if (password !== expectedPassword) {
      setError("Проверьте пароль и попробуйте ещё раз.");
      return;
    }
    sessionStorage.setItem(SESSION_KEY, "true");
    setAuthorized(true);
  };

  if (authorized) return children;

  return (
    <main className="admin-gate">
      <form className="admin-gate-card" onSubmit={submit}>
        <span className="gate-icon">
          <LockKeyhole size={20} />
        </span>
        <p className="eyebrow">только для команды</p>
        <h1>
          Вход в<br />
          <i>jumshak.rooms</i>
        </h1>
        <p>
          Введите пароль администратора, чтобы управлять товарами и акциями.
        </p>
        <label>
          <span>Пароль</span>
          <input
            type="password"
            autoFocus
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError("");
            }}
          />
        </label>
        {error && <small className="gate-error">{error}</small>}
        <button className="button button--dark" type="submit">
          Войти
        </button>
        <Link to="/">Вернуться к витрине</Link>
      </form>
    </main>
  );
}
