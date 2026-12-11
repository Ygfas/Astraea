import Image from "next/image";
import { CardBack } from "./CardBack";
import { cn } from "@/lib/cn";

export function FlipCard({ entry, className, sizes, revealed = false, priority = false }) {
  return (
    <div className={cn("card-shell", className)}>
      <div className="flip-scene">
        <div
          className="flip-inner"
          data-revealed={revealed ? "true" : undefined}
        >
          <div className="flip-face">
            <CardBack bare />
          </div>
          <div className="flip-face flip-front">
            <Image
              src={entry.card.image}
              alt=""
              fill
              sizes={sizes ?? "(max-width: 768px) 30vw, 170px"}
              priority={priority}
              className="tarot-image"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default FlipCard;
