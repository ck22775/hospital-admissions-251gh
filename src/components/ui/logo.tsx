
interface LogoProps {
  className?: string;
}

export function Logo({ className = "h-16 w-16" }: LogoProps) {
  return (
    <img 
      src="/lovable-uploads/1e8b4f88-72b3-4e5c-a9e5-a0b8c7b4d2e3.png" 
      alt="251 ΓΝΑ Logo" 
      className={`object-contain ${className}`}
      onError={(e) => {
        console.error('Logo image failed to load');
        e.currentTarget.style.display = 'none';
      }}
    />
  );
}
