import Link from "next/link";
import { Briefcase, Camera, Code2, Mail, MapPin } from "lucide-react";
import { Brand } from "./brand";
import { XIcon } from "./x-icon";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Brand />
            <p className="footer-blurb">
              A curated marketplace where independent creators publish templates, UI kits, source code, and creative assets — with secure checkout and instant private downloads.
            </p>
            <div className="footer-socials" aria-label="Social links">
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="PixelMart on X"><XIcon /></a>
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="PixelMart on GitHub"><Code2 size={17} /></a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="PixelMart on LinkedIn"><Briefcase size={17} /></a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="PixelMart on Instagram"><Camera size={17} /></a>
            </div>
          </div>
          <div>
            <h4>Marketplace</h4>
            <div className="footer-list">
              <Link href="/explore">Explore products</Link>
              <Link href="/become-seller">Become a seller</Link>
              <Link href="/wishlist">Wishlist</Link>
              <Link href="/compare">Compare assets</Link>
            </div>
          </div>
          <div>
            <h4>Company</h4>
            <div className="footer-list">
              <Link href="/about">About us</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/terms">Terms & conditions</Link>
            </div>
          </div>
          <div>
            <h4>Get in touch</h4>
            <div className="footer-list">
              <span style={{ display: "flex", gap: 9, alignItems: "center" }}><Mail size={15} /> support@pixelmart.example</span>
              <span style={{ display: "flex", gap: 9, alignItems: "center" }}><MapPin size={15} /> Built for creators everywhere</span>
              <Link href="/contact">Send a message →</Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} PixelMart. All rights reserved.</span>
          <span style={{ display: "flex", gap: 18 }}>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/unauthorized">Access help</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
