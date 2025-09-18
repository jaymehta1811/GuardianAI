import { ShieldCheck } from 'lucide-react';

const Logo = ({ className }: { className?: string }) => (
  <div className={`flex items-center gap-2 text-primary ${className}`}>
    <ShieldCheck className="h-8 w-8" />
    <span className="font-headline text-2xl font-bold text-foreground">
      GuardianAI
    </span>
  </div>
);

export default Logo;
