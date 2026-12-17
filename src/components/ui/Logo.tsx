export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <img src="/assets/logo/earnnox-icon.svg" alt="EarnNox icon" className={className} />
  );
}

export function LogoFull({ className = 'h-9' }: { className?: string }) {
  return <img src="/assets/logo/earnnox-logo.svg" alt="EarnNox" className={className} />;
}
