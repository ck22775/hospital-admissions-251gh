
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
          console.error('Logo image failed to load');
          // Show a fallback text if image fails to load
          e.currentTarget.style.display = 'none';
          const parent = e.currentTarget.parentElement;
          if (parent && !parent.querySelector('.logo-fallback')) {
            const fallback = document.createElement('div');
            fallback.className = 'logo-fallback text-blue-600 font-bold text-center flex items-center justify-center';
            fallback.style.width = '100%';
            fallback.style.height = '100%';
            fallback.textContent = '251 ΓΝΑ';
            parent.appendChild(fallback);
          }
        }}
      />
    </div>
  );
}
