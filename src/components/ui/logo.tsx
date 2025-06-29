
interface LogoProps {
  className?: string;
}

export function Logo({ className = "h-16 w-16" }: LogoProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img 
        src="/lovable-uploads/1e8b4f88-72b3-4e5c-a9e5-a0b8c7b4d2e3.png" 
        alt="251 ΓΝΑ Logo" 
        className={`object-contain ${className}`}
        onError={(e) => {
          console.error('Logo image failed to load:', e);
          // Fallback to a text logo if image fails
          const target = e.target as HTMLImageElement;
          target.style.display = 'none';
          const parent = target.parentElement;
          if (parent && !parent.querySelector('.fallback-logo')) {
            const fallback = document.createElement('div');
            fallback.className = `fallback-logo flex items-center justify-center bg-blue-600 text-white font-bold text-sm rounded ${className}`;
            fallback.textContent = '251 ΓΝΑ';
            parent.appendChild(fallback);
          }
        }}
        onLoad={() => {
          console.log('Logo image loaded successfully');
        }}
      />
    </div>
  );
}
