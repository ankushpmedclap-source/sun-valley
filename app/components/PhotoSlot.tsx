import Image from "next/image";

// A photo that fills its parent (which must be positioned). Until a path is
// given it shows the slot's name and size, so adding the photo moves nothing.
export default function PhotoSlot({
  src,
  name,
  size,
  alt,
  sizes,
}: {
  src?: string;
  name: string;
  size: string;
  alt: string;
  sizes: string;
}) {
  return (
    <div className={`slot ${name}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} />
      ) : (
        <span>
          {name}, {size}
        </span>
      )}
    </div>
  );
}
