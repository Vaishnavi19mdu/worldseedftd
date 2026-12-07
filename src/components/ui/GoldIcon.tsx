interface GoldIconProps {
  className?: string;
}

export function GoldIcon({ className = 'w-4 h-4' }: GoldIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M6.5 17.5L4.5 11.5L9.5 6.5L16.5 7.5L19.5 13L15.5 18.5L6.5 17.5Z"
        fill="#E4BD4A"
        stroke="#704214"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 6.5L11.5 12.5L19.5 13M11.5 12.5L6.5 17.5M11.5 12.5L16.5 7.5"
        stroke="#704214"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M8.5 9.2L10.4 8.2L11.2 10.6L9 11.2Z" fill="#FFF3C4" />
    </svg>
  );
}
