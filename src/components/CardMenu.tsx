import { useEffect, useRef, useState } from 'react';

export interface CardMenuItem {
  label: string;
  danger?: boolean;
  confirm?: string;
  onSelect: () => void;
}

export interface CardMenuState {
  top: number;
  left: number;
  items: CardMenuItem[];
}

interface CardMenuProps {
  menu: CardMenuState | null;
  onClose: () => void;
}

export function CardMenu({ menu, onClose }: CardMenuProps) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [armedIndex, setArmedIndex] = useState<number | null>(null);

  useEffect(() => {
    setArmedIndex(null);
  }, [menu]);

  useEffect(() => {
    if (!menu) return;

    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const handleScroll = () => {
      if (!document.body.classList.contains('is-dragging')) {
        onClose();
      }
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [menu, onClose]);

  if (!menu) return null;

  return (
    <div
      ref={menuRef}
      className="card-menu open"
      style={{ top: `${menu.top}px`, left: `${menu.left}px` }}
      role="menu"
    >
      {menu.items.map((item, idx) => {
        const isArmed = armedIndex === idx;
        return (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            className={item.danger ? 'danger' : undefined}
            onClick={(e) => {
              e.stopPropagation();
              if (item.confirm && !isArmed) {
                setArmedIndex(idx);
                return;
              }
              onClose();
              item.onSelect();
            }}
          >
            {isArmed && item.confirm ? item.confirm : item.label}
          </button>
        );
      })}
    </div>
  );
}
