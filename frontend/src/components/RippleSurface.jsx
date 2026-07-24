import { useCallback } from 'react';

/** Material-style water-drop ripple on tap/click. */
export default function RippleSurface({
  as: Tag = 'div',
  className = '',
  children,
  disabled,
  ...props
}) {
  const createRipple = useCallback((event) => {
    const surface = event.currentTarget;
    const rect = surface.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.8;
    const ripple = document.createElement('span');
    ripple.className = 'ripple-drop';

    const x = (event.clientX ?? rect.left + rect.width / 2) - rect.left - size / 2;
    const y = (event.clientY ?? rect.top + rect.height / 2) - rect.top - size / 2;

    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    surface.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  }, []);

  const handlePointerDown = (event) => {
    if (disabled) return;
    createRipple(event);
    props.onPointerDown?.(event);
  };

  return (
    <Tag
      {...props}
      disabled={disabled}
      className={`ripple-surface ${className}`.trim()}
      onPointerDown={handlePointerDown}
    >
      {children}
    </Tag>
  );
}
