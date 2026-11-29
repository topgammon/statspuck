import { LINKEDIN_URL, X_URL } from "@/lib/support-links";

// LinkedIn + X icon links (footer, Contact page). Profiles live in src/lib/support-links.ts.

export function LinkedInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm6.5 0h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11z" />
    </svg>
  );
}

export function XLogoIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3zm-1.08 16.17h1.7L7.4 4.73H5.58l11.09 14.44z" />
    </svg>
  );
}

const ICON_LINK =
  "grid h-9 w-9 place-items-center rounded-full border border-[#262B36] bg-[#0B0D10]/60 text-[#94A3B8] transition hover:border-[#38BDF8]/60 hover:text-white";

export function SocialLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="StatsPuck founder on LinkedIn" title="LinkedIn" className={ICON_LINK}>
        <LinkedInIcon />
      </a>
      <a href={X_URL} target="_blank" rel="noopener noreferrer" aria-label="StatsPuck founder on X" title="X" className={ICON_LINK}>
        <XLogoIcon />
      </a>
    </div>
  );
}
