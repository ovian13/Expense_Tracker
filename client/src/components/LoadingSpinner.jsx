export default function LoadingSpinner({ size = 'md', text = '' }) {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-8 w-8 border-3',
    lg: 'h-12 w-12 border-4',
    xl: 'h-16 w-16 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizes[size]} rounded-full border-surface-700 border-t-primary-500 animate-spin`}
      />
      {text && (
        <p className="text-sm text-surface-400 animate-pulse">{text}</p>
      )}
    </div>
  );
}
