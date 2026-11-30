export default function BentoCard({
  children,
  className = '',
  variant = 'default', // 'default' | 'secondary' | 'beige'
  as: Component = 'div',
  ...props
}) {
  const variantClass =
    variant === 'secondary'
      ? 'surface-recessed'
      : variant === 'beige'
        ? 'surface-beige'
        : 'bento-card';

  return (
    <Component
      className={`${variantClass} rounded-[24px] relative overflow-hidden ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
