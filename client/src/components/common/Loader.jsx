
import "../../styles/Loading.css";

export function PageLoader({ message = "Preparing your experience..." }) {
  return (
    <div className="cc-page-loader">
      <div className="cc-loader-brand">
        <span className="cc-loader-icon">C</span>
        <h2>ComputerClasses</h2>
      </div>

      <div className="cc-loader-track">
        <span />
      </div>

      <p>{message}</p>
    </div>
  );
}

export function Skeleton({ type = "card", count = 3 }) {
  return (
    <div className={`cc-skeleton-group cc-skeleton-${type}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div className="cc-skeleton-item" key={index}>
          {type === "card" && (
            <>
              <div className="cc-skeleton-line short" />
              <div className="cc-skeleton-line medium" />
              <div className="cc-skeleton-line long" />
            </>
          )}

          {type === "table" && (
            <>
              <div className="cc-skeleton-line medium" />
              <div className="cc-skeleton-line long" />
              <div className="cc-skeleton-line short" />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function ButtonLoader({ text = "Please wait..." }) {
  return (
    <span className="cc-button-loader">
      <span className="cc-spinner" />
      {text}
    </span>
  );
}

export function LoadingOverlay({ message = "Loading..." }) {
  return (
    <div className="cc-loading-overlay">
      <span className="cc-spinner" />
      <p>{message}</p>
    </div>
  );
}

export default PageLoader;
