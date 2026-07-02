import { useLayoutEffect, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';

const POPOVER_WIDTH = 320;

interface Props {
  anchorRef: RefObject<HTMLElement>;
  onClose: () => void;
  children: ReactNode;
  align?: 'left' | 'right';
}

function IconPopover({ anchorRef, onClose, children, align = 'left' }: Props) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const left = align === 'right' ? rect.right - POPOVER_WIDTH : rect.left;
    const clampedLeft = Math.max(8, Math.min(left, window.innerWidth - POPOVER_WIDTH - 8));
    setPosition({ top: rect.bottom + 8, left: clampedLeft });
  }, [anchorRef, align]);

  if (!position) return null;

  return createPortal(
    <>
      <div className="icon-popover-backdrop" onClick={onClose} />
      <div className="icon-popover" style={{ top: position.top, left: position.left }} onClick={(event) => event.stopPropagation()}>
        {children}
      </div>
    </>,
    document.body,
  );
}

export default IconPopover;
