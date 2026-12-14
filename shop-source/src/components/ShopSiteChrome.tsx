import { site } from "../lib/shop";

const lessons = "/free-lessons.html";
export function ShopFooter() {
  const logo = site + "images/performance/logo-a1aa5bfd1b-";
  const logoSources = [160, 240, 320, 480]
    .map((width) => `${logo}${width}-lossless.webp ${width}w`)
    .join(", ");

  return (
    <footer className="shop-site-footer" data-darja-footer>
      <div className="shop-footer-main">
        <div className="shop-footer-brand">
          <img
            src={site + "images/full-logo.png"}
            srcSet={logoSources}
            sizes="190px"
            width="1942"
            height="809"
            alt="Darja with Mongia"
          />
          <p>Friendly Tunisian Arabic lessons and free resources to help you speak with confidence.</p>
        </div>
        <div className="shop-footer-column">
          <h3>Explore</h3>
          <a href={"/"}>Home</a>
          <a href={lessons}>Free Lessons</a>
          <a href={"/podcast.html"}>Podcast</a>
          <a href={"/meet-your-teacher/"}>About Mongia</a>
          <a href={"/#faq"}>FAQ</a>
          <a href={"/#newsletter"}>Email updates</a>
        </div>
        <div className="shop-footer-column">
          <h3>Learn with me</h3>
          <a href="/live-lessons/#lesson-options">
            Book a private lesson
          </a>
          <a href="https://open.spotify.com/show/4dMV2mNPZem28TFqm37qv8" target="_blank" rel="noopener noreferrer">
            Listen on Spotify
          </a>
        </div>
        <div className="shop-footer-column shop-footer-contact">
          <h3>Say Asslema</h3>
          <p>Questions or learning enquiries?</p>
          <a href="mailto:contact@darjawithmongia.com">contact@darjawithmongia.com</a>
        </div>
      </div>
      <div className="shop-footer-bottom">
        <p>© 2026 Darja with Mongia — Learn Tunisian Arabic Online.</p>
        <p>Made with <span>♥</span> for Tunisian Arabic learners.</p>
      </div>
    </footer>
  );
}
