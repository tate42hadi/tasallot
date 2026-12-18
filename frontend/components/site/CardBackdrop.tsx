import Image from "next/image";
import type { CardImage } from "@/lib/course-cards";

interface CardBackdropProps {
  image: CardImage;
}

export default function CardBackdrop({
  image,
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
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b132b]/95 via-[#0b132b]/80 to-[#0b132b]/45" />
    </div>
  );
}
