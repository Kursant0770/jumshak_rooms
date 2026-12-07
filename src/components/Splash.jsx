import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./splash.css";

// ВРЕМЕННОЕ фото для разработки. Окончательное (горизонтальное для
// компьютера и вертикальное для телефона) должна прислать заказчица.
const SPLASH_PHOTO = {
  src: "/products/high-collar-cardigan/2-1280.webp",
  srcSet:
    "/products/high-collar-cardigan/2-640.webp 640w, /products/high-collar-cardigan/2-1280.webp 1280w",
};

// Показываем один раз за сеанс (до закрытия вкладки).
const SEEN_KEY = "jumshak-splash-seen";
const LEAVE_MS = 600;

function wasSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Приватный режим без sessionStorage — просто покажем заставку снова.
  }
}

/**
 * Полноэкранная заставка при входе на главную.
 * Пока она открыта, остальной сайт недоступен (inert) и не прокручивается,
 * фокус — на кнопке «Войти». Закрывается кнопкой, Enter, пробелом, Esc,
 * кликом, прокруткой колесом или свайпом вверх.
 */
export default function Splash() {
  const [phase, setPhase] = useState(() => (wasSeen() ? "gone" : "shown"));
  const [photoState, setPhotoState] = useState("loading");
  const buttonRef = useRef(null);
  const touchStartY = useRef(null);

  const enter = useCallback(() => {
    setPhase((current) => {
      if (current !== "shown") return current;
      markSeen();
      return "leaving";
    });
  }, []);

  // Блокируем сайт под заставкой: прокрутку и доступ с клавиатуры.
  useEffect(() => {
    if (phase === "gone") return undefined;
    const root = document.getElementById("root");
    const html = document.documentElement;
    const prevBody = document.body.style.overflow;
    const prevHtml = html.style.overflow;
    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    if (root) root.inert = true;
    return () => {
      document.body.style.overflow = prevBody;
      html.style.overflow = prevHtml;
      if (root) root.inert = false;
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "shown") buttonRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // Клавиши и прокрутка колесом.
  useEffect(() => {
    if (phase !== "shown") return undefined;
    const onKeyDown = (event) => {
      if (["Enter", " ", "Spacebar", "Escape"].includes(event.key)) {
        event.preventDefault();
        enter();
        return;
      }
      // Внутри заставки одна кнопка — фокус с неё не уходит.
      if (event.key === "Tab") {
        event.preventDefault();
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    const onWheel = (event) => {
      if (event.deltaY > 0) enter();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", onWheel);
    };
  }, [phase, enter]);

  // После анимации исчезновения убираем заставку из DOM.
  useEffect(() => {
    if (phase !== "leaving") return undefined;
    const reduce = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = setTimeout(() => setPhase("gone"), reduce ? 0 : LEAVE_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  if (phase === "gone") return null;

  const className = [
    "splash",
    phase === "leaving" && "splash--leaving",
    photoState === "ready" && "splash--photo-ready",
    photoState === "failed" && "splash--plain",
  ]
    .filter(Boolean)
    .join(" ");

  return createPortal(
    <div
      className={className}
      role="dialog"
      aria-modal="true"
      aria-label="Jumshak Rooms"
      onClick={enter}
      onTouchStart={(event) => {
        touchStartY.current = event.touches[0]?.clientY ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStartY.current;
        const end = event.changedTouches[0]?.clientY;
        touchStartY.current = null;
        if (start !== null && end !== undefined && start - end > 40) enter();
      }}
    >
      {photoState !== "failed" && (
        <img
          className="splash__photo"
          src={SPLASH_PHOTO.src}
          srcSet={SPLASH_PHOTO.srcSet}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          onLoad={() => setPhotoState("ready")}
          onError={() => setPhotoState("failed")}
        />
      )}
      <div className="splash__content">
        <p className="splash__title" aria-hidden="true">
          <span className="splash__name">JUMSHAK</span>
          <span className="splash__rooms">ROOMS</span>
        </p>
        <button
          ref={buttonRef}
          type="button"
          className="splash__enter"
          onClick={(event) => {
            event.stopPropagation();
            enter();
          }}
        >
          Войти
        </button>
      </div>
    </div>,
    document.body,
  );
}
