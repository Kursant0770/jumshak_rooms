import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="empty-page shell">
          <h1>Что-то пошло не так.</h1>
          <p>Попробуйте обновить страницу или вернуться на главную.</p>
          <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginTop: "20px" }}>
            <button
              type="button"
              className="button button--dark"
              onClick={() => window.location.reload()}
            >
              Обновить страницу
            </button>
            <a className="text-link" href="/">
              На главную
            </a>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
