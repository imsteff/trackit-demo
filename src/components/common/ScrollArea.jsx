export default function ScrollArea({ children, className = '', axis = 'y' }) {
  const overflow =
    axis === 'x' ? 'overflow-x-auto overflow-y-hidden'
    : axis === 'both' ? 'overflow-auto'
    : 'overflow-y-auto overflow-x-hidden';

  return (
    <div className={`scrollbar-app ${overflow} ${className}`}>
      {children}
    </div>
  );
}
