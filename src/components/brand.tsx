import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link className="brand" href={href} aria-label="PixelMart home">
      <span className="brand-mark" aria-hidden="true">P</span>
      <span>pixelmart</span>
    </Link>
  );
}
