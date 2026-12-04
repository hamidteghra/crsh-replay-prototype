/* eslint-disable @next/next/no-img-element */
export function Coin({ className = "w-5 h-5" }: { className?: string }) {
  return <img src="/img/coin.png" alt="coin" className={`inline-block object-contain ${className}`} />;
}
export function Ticket({ className = "w-5 h-5" }: { className?: string }) {
  return <img src="/img/ticket.png" alt="ticket" className={`inline-block object-contain ${className}`} />;
}
