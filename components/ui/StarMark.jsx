export function StarMark({ className = "h-4 w-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 1.8c.5 5.5 4.7 9.7 10.2 10.2-5.5.5-9.7 4.7-10.2 10.2C11.5 16.7 7.3 12.5 1.8 12 7.3 11.5 11.5 7.3 12 1.8Z"
        fill="currentColor"
      />
      <circle cx="12" cy="12" r="2.1" fill="var(--bg)" />
    </svg>
  );
}
