import Link from "next/link";

const categories = [
  ["01", "Website templates", "Polished starting points for the next big idea."],
  ["02", "UI kits & graphics", "Thoughtful details for products with personality."],
  ["03", "Code & learning", "Useful tools and resources made by creators."],
];

export default function HomePage() {
  return <div className="shell">
    <header className="site-header">
      <nav className="container nav-row" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="PixelMart home"><span className="brand-mark">P</span>pixelmart</Link>
        <div className="nav-links"><Link href="/">Home</Link><Link href="/explore">Explore products</Link><Link href="/become-seller">Become a seller</Link></div>
        <Link className="button" href="/login">Sign in</Link>
      </nav>
    </header>
    <main>
      <section className="hero"><div className="container hero-grid">
        <div><span className="eyebrow">A little more made by people</span><h1>Good ideas deserve <span style={{ color: "var(--accent)" }}>great tools.</span></h1><p>Find thoughtful digital goods from independent creators. One-of-a-kind assets for the things you’re excited to make.</p>
          <form action="/explore" className="search-form"><label htmlFor="home-search" className="sr-only">Search digital products</label><input id="home-search" name="q" placeholder="Try ‘portfolio template’ or ‘icons’" /><button className="button" type="submit">Explore</button></form>
        </div>
        <div className="art-board" aria-label="A preview collage of digital design resources" role="img"><div className="art-card one"><div className="art-swatch"/><div className="art-lines"/><div className="art-lines short"/></div><div className="art-card two"><div className="art-swatch"/><div className="art-lines"/><div className="art-lines short"/></div><div className="art-card three"><strong>Made to make</strong><div className="art-lines"/><div className="art-lines short"/></div></div>
      </div></section>
      <section className="section"><div className="container"><div className="section-head"><div><span className="eyebrow">Find your next favorite</span><h2>Explore the creative shelf</h2><p>Useful things, made with care.</p></div><Link href="/explore">Browse all →</Link></div><div className="tiles">{categories.map(([n, title, detail]) => <article className="tile" key={n}><span>{n} / COLLECTION</span><strong>{title}</strong><span>{detail}</span></article>)}</div></div></section>
    </main>
    <footer className="site-footer"><div className="container footer-row"><div><Link className="brand" href="/"><span className="brand-mark">P</span>pixelmart</Link><p>Independent ideas. Useful digital goods.</p></div><div className="footer-links"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div><small>© {new Date().getFullYear()} PixelMart</small></div></footer>
  </div>;
}

