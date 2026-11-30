export default function PrivacyLensLogo({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="PrivacyLens Emblem"
    >
      <circle cx="16" cy="16" r="13.5" fill="#DCE5DC" stroke="#769F98" strokeWidth="1.5" />
      <path
        d="M16 6.5C16.9 11.7 20.3 15.1 25.5 16C20.3 16.9 16.9 20.3 16 25.5C15.1 20.3 11.7 16.9 6.5 16C11.7 15.1 15.1 11.7 16 6.5Z"
        fill="#34483F"
      />
      <circle cx="16" cy="16" r="2.6" fill="#C99B70" />
    </svg>
  );
}
