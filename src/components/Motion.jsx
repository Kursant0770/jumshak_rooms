import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, X } from "lucide-react";

/**
 * Плавно проявляет блок при попадании в область видимости.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}) {
  const Tag = as;
  const ref = useRef(null);
  const [visible, setVisible] = useState(
    () =>
      typeof IntersectionObserver === "undefined" ||
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches),
  );

  useEffect(() => {
    if (visible) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`.trim()}
      style={{ "--reveal-delay": `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

// Локальные фото товаров лежат в двух размерах: /products/<id>/<n>-640.webp и -1280.webp.
const LOCAL_PRODUCT_IMAGE = /^(\/products\/.+)-(640|1280)\.webp$/;

function buildSrcSet(src) {
  const match = LOCAL_PRODUCT_IMAGE.exec(src || "");
  if (!match) return undefined;
  return `${match[1]}-640.webp 640w, ${match[1]}-1280.webp 1280w`;
}

function SmartImageInner({
  src,
  alt,
  className = "",
  loading = "lazy",
  sizes = "(max-width: 700px) 100vw, 33vw",
  fallbackTitle,
}) {
  const srcSet = buildSrcSet(src);
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
        setLoaded(true);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (failed || !src) {
    return (
      <div
        className={`smart-image-fallback ${className}`.trim()}
        role="img"
        aria-label={alt || fallbackTitle || "jumshak.rooms"}
      >
        <span>jumshak.rooms</span>
        <strong>{fallbackTitle || alt || "Уютная коллекция"}</strong>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={alt}
      loading={loading}
      className={`smart-image ${loaded ? "is-loaded" : ""} ${className}`.trim()}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Изображение с плавным появлением после загрузки и аккуратным fallback.
 */
export function SmartImage(props) {
  return <SmartImageInner key={props.src || "empty"} {...props} />;
}

/**
 * Всплывающее уведомление о действиях покупателя.
 */
export function ToastBanner({ toast, onDismiss }) {
  if (!toast) return null;
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      <div className="toast-card" key={toast.id}>
        <span className="toast-icon">
          <Check size={14} />
        </span>
        <span className="toast-text">{toast.message}</span>
        {toast.actionLabel && toast.actionTo && (
          <Link className="toast-action" to={toast.actionTo} onClick={onDismiss}>
            {toast.actionLabel} <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}
        <button
          type="button"
          className="toast-close"
          onClick={onDismiss}
          aria-label="Закрыть уведомление"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
