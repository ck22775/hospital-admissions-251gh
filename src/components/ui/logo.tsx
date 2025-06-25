
interface LogoProps {
  className?: string;
}

export function Logo({ className = "h-16 w-16" }: LogoProps) {
  return (
    <img 
      src="/api/placeholder/200/200" 
      alt="251 ΓΝΑ Logo" 
      className={`object-contain ${className}`}
    />
  );
}
