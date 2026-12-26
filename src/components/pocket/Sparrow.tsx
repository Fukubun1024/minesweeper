import type { Status } from "@/lib/mines";

type Mood = Status | "think";

export function Sparrow({ mood }: { mood: Mood }) {
  const blush = mood === "won" ? 0.9 : 0.45;
  return (
    <svg className={`sparrow sparrow-${mood}`} viewBox="0 0 120 120" aria-hidden="true">
      <ellipse cx="60" cy="104" rx="28" ry="6" fill="rgba(28,23,18,0.12)" />
      <path
        d="M34 58c0-20 12-34 26-34s26 14 26 34c0 22-12 36-26 36S34 80 34 58z"
        fill="#fffaf2"
      />
      <path d="M38 62c2 18 12 28 22 28s20-10 22-28c-8 8-36 8-44 0z" fill="#f0e2c8" />
      <circle cx="48" cy="54" r="3.2" fill="#1c1712" />
      <circle cx="72" cy="54" r="3.2" fill="#1c1712" />
      {mood === "lost" ? (
        <>
          <path d="M44 50l8 8M52 50l-8 8" stroke="#1c1712" strokeWidth="2" />
          <path d="M68 50l8 8M76 50l-8 8" stroke="#1c1712" strokeWidth="2" />
        </>
      ) : (
        <>
          <circle cx="48" cy="54" r="3.2" fill="#1c1712" />
          <circle cx="72" cy="54" r="3.2" fill="#1c1712" />
        </>
      )}
      <path d="M60 57.5 70 61.5 60 65.5 50 61.5z" fill="#e25b3a" />
      <circle cx="40" cy="62" r="4.5" fill={`rgba(226,91,58,${blush})`} />
      <circle cx="80" cy="62" r="4.5" fill={`rgba(226,91,58,${blush})`} />
      <path
        d="M42 36c-8-12 4-20 12-12"
        fill="none"
        stroke="#d7c4a4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M78 36c8-12-4-20-12-12"
        fill="none"
        stroke="#d7c4a4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {mood === "won" ? (
        <path d="M50 78c6 6 14 6 20 0" fill="none" stroke="#1c1712" strokeWidth="2.2" strokeLinecap="round" />
      ) : mood === "lost" ? (
        <path d="M50 82c6-5 14-5 20 0" fill="none" stroke="#1c1712" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M52 80h16" fill="none" stroke="#1c1712" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
}
