import Image from "next/image";
import type { CardImage } from "@/lib/card-images";

interface CardBackdropProps {
  image: CardImage;
  /** "surface": a card on the page background (fades into the theme colour). "dark": a card on top of a photo. */
  tone?: "surface" | "dark";
}

/**
 * A faint picture behind a card's content.
 * The parent card must be `relative isolate overflow-hidden`: the picture sits at -z-10 inside it, so the text
 * and buttons on top stay untouched. Add the `photo-card` class to that card (globals.css) for a soft text halo. object-cover on a full-size box = no stretching or squashing.
 */
export default function CardBackdrop({
  image,
  tone = "surface",
}: CardBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <Image
        src={image.src}
        alt=""
        fill
        sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
        draggable={false}
        style={{ objectPosition: image.position ?? "center" }}
        className="h-full w-full object-cover opacity-80 transition-transform duration-700 ease-out group-hover:scale-105"
      />
      {/* only 20% of the card colour on top, so the picture shows at about 80% */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b132b]/95 via-[#0b132b]/80 to-[#0b132b]/45" />
    </div>
  );
}
