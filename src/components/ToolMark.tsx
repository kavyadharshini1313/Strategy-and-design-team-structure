import { useId } from 'react';

export function LocationPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M12 22s7-7.58 7-13A7 7 0 0 0 5 9c0 5.42 7 13 7 13z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.6-3.6" />
    </svg>
  );
}

interface ToolMarkProps {
  name: string;
}

export function ToolMark({ name }: ToolMarkProps) {
  const uid = useId().replace(/:/g, '');

  switch (name) {
    case 'ChatGPT':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="#10A37F" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M12 3.2 19 7.1v7.8L12 18.8 5 14.9V7.1z" />
          <path d="M12 3.2v7.8l7 3.9M12 11 5 14.9" />
        </svg>
      );

    case 'Claude':
      return (
        <svg viewBox="0 0 24 24" fill="#D97757">
          <g transform="translate(12,12)">
            <rect x="-1.05" y="-11" width="2.1" height="22" rx="1.05" />
            <rect x="-1.05" y="-11" width="2.1" height="22" rx="1.05" transform="rotate(45)" />
            <rect x="-1.05" y="-11" width="2.1" height="22" rx="1.05" transform="rotate(90)" />
            <rect x="-1.05" y="-11" width="2.1" height="22" rx="1.05" transform="rotate(135)" />
            <rect x="-.85" y="-11" width="1.7" height="22" rx=".85" transform="rotate(22.5)" />
            <rect x="-.85" y="-11" width="1.7" height="22" rx=".85" transform="rotate(67.5)" />
            <rect x="-.85" y="-11" width="1.7" height="22" rx=".85" transform="rotate(112.5)" />
            <rect x="-.85" y="-11" width="1.7" height="22" rx=".85" transform="rotate(157.5)" />
          </g>
        </svg>
      );

    case 'Gemini AI':
      return (
        <svg viewBox="0 0 24 24">
          <defs>
            <linearGradient id={`gem-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4285F4" />
              <stop offset=".55" stopColor="#9B72CB" />
              <stop offset="1" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            d="M12 1.5c.5 5.6 4.4 9.5 10 10-5.6.5-9.5 4.4-10 10-.5-5.6-4.4-9.5-10-10 5.6-.5 9.5-4.4 10-10z"
            fill={`url(#gem-${uid})`}
          />
        </svg>
      );

    case 'Figma':
    case 'Figma Make':
      return (
        <svg viewBox="0 0 24 24">
          <rect x="6" y="1.5" width="6" height="7" rx="3.5" fill="#F24E1E" />
          <rect x="12" y="1.5" width="6" height="7" rx="3.5" fill="#FF7262" />
          <rect x="6" y="8.5" width="6" height="7" rx="3.5" fill="#A259FF" />
          <rect x="6" y="15.5" width="6" height="7" rx="3.5" fill="#0ACF83" />
          <circle cx="15" cy="12" r="3.5" fill="#1ABCFE" />
        </svg>
      );

    case 'Photoshop':
      return (
        <div className="mark" style={{ background: '#001E36', color: '#31A8FF' }}>
          Ps
        </div>
      );

    case 'Illustrator':
      return (
        <div className="mark" style={{ background: '#2B0000', color: '#FF9A00' }}>
          Ai
        </div>
      );

    case 'After Effects':
      return (
        <div className="mark" style={{ background: '#00005B', color: '#9999FF' }}>
          Ae
        </div>
      );

    case 'Premiere Pro':
      return (
        <div className="mark" style={{ background: '#00005B', color: '#9999FF' }}>
          Pr
        </div>
      );

    case 'Adobe Suite':
      return (
        <svg viewBox="0 0 24 24" fill="#EC1C24">
          <path d="M9.2 2.5H2.5v19zM14.8 2.5h6.7v19zM12 8.6l4.3 12.9h-2.8l-1.3-3.9H8.9z" />
        </svg>
      );

    case 'Canva':
      return (
        <svg viewBox="0 0 24 24">
          <defs>
            <linearGradient id={`cnv-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#00C4CC" />
              <stop offset="1" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="10.5" fill={`url(#cnv-${uid})`} />
          <path
            d="M15.4 14.6c-.9 1.5-2.4 2.5-3.9 2.5-2 0-3.3-1.6-3.3-3.9 0-3.1 2-6.1 4.4-6.1 1.2 0 1.9.7 1.9 1.7 0 .6-.2 1.1-.6 1.5-.3.3-.7.1-.6-.3.1-.3.1-.6.1-.8 0-.6-.3-1-.8-1-1.3 0-2.5 2.4-2.5 4.6 0 1.5.7 2.4 1.8 2.4 1 0 2-.7 2.8-1.9.3-.4.9-.1.7.3z"
            fill="#fff"
          />
        </svg>
      );

    case 'MS Office':
      return (
        <svg viewBox="0 0 24 24">
          <rect x="2.5" y="2.5" width="8.5" height="8.5" fill="#F25022" />
          <rect x="13" y="2.5" width="8.5" height="8.5" fill="#7FBA00" />
          <rect x="2.5" y="13" width="8.5" height="8.5" fill="#00A4EF" />
          <rect x="13" y="13" width="8.5" height="8.5" fill="#FFB900" />
        </svg>
      );

    case 'Midjourney':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#1B1B1F"
          strokeWidth="1.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M11.2 15.5V4.2c-3.6 2-6 5.5-7 11.3z" fill="#1B1B1F" />
          <path d="M13 15.5V7.6c2.5 1.6 4.2 4 5 7.9z" fill="#1B1B1F" />
          <path d="M2.5 18.2c1.4 1.4 3 2.1 4.8 2.1h9.4c1.8 0 3.4-.7 4.8-2.1" />
        </svg>
      );

    case 'Stitch':
      return (
        <div className="mark" style={{ background: '#1F2937', color: '#93C5FD' }}>
          St
        </div>
      );

    case 'Cursor':
      return (
        <svg viewBox="0 0 24 24">
          <defs>
            <linearGradient id={`cur1-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6E7484" />
              <stop offset="1" stopColor="#22252E" />
            </linearGradient>
            <linearGradient id={`cur2-${uid}`} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C9CDD8" />
              <stop offset="1" stopColor="#565B69" />
            </linearGradient>
          </defs>
          <path d="M12 1.8 21.4 7v10L12 22.2 2.6 17V7z" fill={`url(#cur1-${uid})`} />
          <path d="M12 1.8 21.4 7 12 12.3 2.6 7z" fill={`url(#cur2-${uid})`} />
          <path d="M12 12.3V22.2L21.4 17V7z" fill="#3A3F4B" />
        </svg>
      );

    case 'Codex':
      return (
        <svg viewBox="0 0 24 24">
          <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#0D0D0D" />
          <path
            d="M12 5.4c1.5 0 2.8.8 3.4 2 1.4.1 2.6 1 3.1 2.3.5 1.4.1 2.9-1 3.8.2 1.4-.4 2.8-1.6 3.5-1.2.8-2.7.7-3.9-.1-1.3.6-2.8.4-3.9-.5-1.1-.9-1.5-2.4-1.1-3.7-1-1-1.3-2.5-.8-3.8.6-1.3 1.9-2.1 3.3-2.1.6-.9 1.5-1.4 2.5-1.4z"
            fill="none"
            stroke="#fff"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M12 9.1v5.8M9.6 10.5v3M14.4 10.5v3"
            stroke="#fff"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>
      );

    default:
      return (
        <div className="mark" style={{ background: '#EEF1F6', color: '#5C6679' }}>
          {name.slice(0, 2)}
        </div>
      );
  }
}
