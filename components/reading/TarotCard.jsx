import Image from "next/image";
import { CardBack } from "./CardBack";
import { cn } from "@/lib/cn";

export function TarotCard({
  card,
  faceUp = false,
  className,
  sizes = "(max-width: 640px) 40vw, 180px",
  priority = false,
  alt,
}) {
  if (!faceUp) {
    return <CardBack className={className} />;
  }

  return (
    <div className={cn("card-shell", className)}>
      <Image
        src={card.image}
        alt={alt ?? `${card.name}, kartu tarot`}
        fill
        sizes={sizes}
        priority={priority}
        className="tarot-image"
      />
    </div>
  );
}

export default TarotCard;
