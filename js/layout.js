/* =========================================================
   Shared layout: nav, menu, footer, loader, page transition,
   overlays & SVG sprites — injected on every page.
   ========================================================= */
(() => {
  const page = document.body.dataset.page || "home";
  const links = [
    ["index.html", "Home", "home"],
    ["stay.html", "Stay", "stay"],
    ["explore.html", "Explore", "explore"],
    ["cafe.html", "Café Sutra", "cafe"],
    ["gallery.html", "Gallery", "gallery"],
  ];
  const navLinks = links
    .map(([href, label, key]) => `<a href="${href}" class="${key === page ? "is-active" : ""}" data-scramble>${label}</a>`)
    .join("");
  const menuLinks = links
    .map(([href, label, key], i) => `<a href="${href}" class="${key === page ? "is-active" : ""}"><small>0${i + 1}</small>${label}</a>`)
    .join("");

  const SPRITES = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <mask id="monstera-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="220">
      <rect width="200" height="220" fill="#000"/>
      <path d="M100 12 C165 8 198 62 192 122 C186 182 140 214 100 204 C60 214 14 182 8 122 C2 62 35 16 100 12Z" fill="#fff"/>
      <g stroke="#000" stroke-width="9" stroke-linecap="round">
        <line x1="100" y1="110" x2="8" y2="82"/><line x1="100" y1="110" x2="14" y2="150"/><line x1="100" y1="110" x2="45" y2="196"/>
        <line x1="100" y1="110" x2="192" y2="82"/><line x1="100" y1="110" x2="186" y2="150"/><line x1="100" y1="110" x2="155" y2="196"/>
      </g>
      <g fill="#000">
        <ellipse cx="62" cy="70" rx="7" ry="11" transform="rotate(-30 62 70)"/><ellipse cx="138" cy="70" rx="7" ry="11" transform="rotate(30 138 70)"/>
        <ellipse cx="58" cy="128" rx="6" ry="9"/><ellipse cx="142" cy="128" rx="6" ry="9"/>
      </g>
    </mask>
    <symbol id="monstera" viewBox="0 0 200 220"><rect width="200" height="220" fill="currentColor" mask="url(#monstera-cut)"/></symbol>
    <symbol id="banana" viewBox="0 0 120 340">
      <path d="M60 0 C108 50 118 190 64 340 C2 190 8 50 60 0Z" fill="currentColor"/>
      <path d="M60 6 C64 120 64 230 63 338" stroke="rgba(255,255,255,.22)" stroke-width="3" fill="none"/>
      <g stroke="rgba(0,0,0,.14)" stroke-width="1.5" fill="none">
        <path d="M62 60 L100 40"/><path d="M62 100 L108 85"/><path d="M62 140 L110 130"/><path d="M62 180 L106 178"/><path d="M62 220 L98 225"/>
        <path d="M60 60 L20 40"/><path d="M60 100 L14 85"/><path d="M60 140 L12 130"/><path d="M60 180 L16 178"/><path d="M60 220 L26 225"/>
      </g>
    </symbol>
    <symbol id="palm" viewBox="0 0 400 400"><g id="palm-g"></g></symbol>
  </defs></svg>`;

  const firstVisit = !sessionStorage.getItem("havanna-visited");

  const LOADER = firstVisit ? `
  <div class="loader" id="loader">
    <div class="loader__inner">
      <img class="loader__logo" src="images/logo.jpg" alt="" />
      <p class="loader__text">loading <em>susegad</em> mode<span class="dots">...</span></p>
      <div class="loader__bar"><span id="loaderBar"></span></div>
      <p class="loader__pct"><span id="loaderPct">0</span>%</p>
    </div>
  </div>` : "";

  const TRANSITION = `
  <div class="pt ${firstVisit ? "" : "pt--in"}" id="pt" aria-hidden="true">
    <div class="pt__panel pt__panel--lime"></div>
    <div class="pt__panel pt__panel--pink"></div>
    <div class="pt__panel pt__panel--green">
      <svg class="pt__leaf pt__leaf--1"><use href="#monstera"/></svg>
      <svg class="pt__leaf pt__leaf--2"><use href="#banana"/></svg>
      <div class="pt__brand"><img src="images/logo.jpg" alt=""/><span class="pt__label"></span></div>
    </div>
  </div>`;

  const CHROME = `
  <div class="grain" aria-hidden="true"></div>
  <div class="progress" aria-hidden="true"><span></span><i>🌿</i></div>
  <div class="cursor" id="cursor" aria-hidden="true"><span class="cursor__label"></span></div>
  <canvas id="leafCanvas" class="leaf-canvas" aria-hidden="true"></canvas>
  <div class="fireflies" aria-hidden="true"></div>

  <header class="nav" id="nav">
    <a href="index.html" class="nav__brand" aria-label="Havanna home">
      <img src="images/logo.jpg" alt="" />
      <span>HAVANNA<small>jungle stay</small></span>
    </a>
    <nav class="nav__links" aria-label="Main">${navLinks}</nav>
    <div class="nav__right">
      <button class="mode-toggle" id="modeToggle" aria-label="Toggle purple hours mode" title="Purple hours?">
        <span>☀️</span><span>🌙</span>
      </button>
      <a href="book.html" class="btn btn--lime nav__cta ${page === "book" ? "is-active" : ""}">Book a vibe ↗</a>
      <button class="burger" id="burger" aria-label="Open menu"><span></span><span></span></button>
    </div>
  </header>

  <div class="menu" id="menu">
    <svg class="menu__leaf l1"><use href="#monstera"/></svg>
    <svg class="menu__leaf l2"><use href="#banana"/></svg>
    <div class="menu__links">${menuLinks}<a href="book.html" class="menu__book">Book now 🌴</a></div>
    <p class="menu__foot">📞 +91 78755 22063 · @havannastaysgoa</p>
  </div>`;

  const FOOTER = `
  <footer class="footer">
    <div class="footer__cta container">
      <p class="eyebrow eyebrow--light">ready for slower mornings?</p>
      <a href="book.html" class="footer__book magnetic" data-cursor="book">Book your<br><em>jungle escape</em> ↗</a>
    </div>
    <div class="footer__marquee" aria-hidden="true">
      <div class="footer__track"><span>SUSEGAD</span><span>✦</span><span>SUSEGAD</span><span>✦</span><span>SUSEGAD</span><span>✦</span><span>SUSEGAD</span><span>✦</span></div>
    </div>
    <div class="container footer__grid">
      <div class="footer__brand">
        <img src="images/logo.jpg" alt="Havanna Jungle Stay logo" />
        <p class="hand">Come as you are. Slow down.<br>Feel at home. That's the Havanna way. 🌴</p>
      </div>
      <div>
        <h4>Explore</h4>
        ${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join("")}
        <a href="book.html">Book</a>
      </div>
      <div>
        <h4>Say hi</h4>
        <a href="tel:+917875522063">+91 78755 22063</a>
        <a href="tel:+917083961997">+91 70839 61997</a>
        <a href="https://www.instagram.com/havannastaysgoa/" target="_blank" rel="noopener">Instagram ↗</a>
      </div>
      <div>
        <h4>Find us</h4>
        <a href="https://www.google.com/maps/search/?api=1&query=Havanna+Jungle+Stay+Palolem+Road+Agonda+Canacona+Goa+403702" target="_blank" rel="noopener">Dumane, Palolem Road, Shristhal, Agonda, Canacona, Goa 403702</a>
      </div>
    </div>
    <div class="container footer__bottom">
      <span>© ${new Date().getFullYear()} Havanna Jungle Stay</span>
      <a href="#top" class="to-top" data-cursor="up">back to the treetops ↑</a>
    </div>
  </footer>

  <a class="wa-float" href="https://wa.me/917875522063?text=Hi%20Havanna!%20%F0%9F%8C%B4%20I'd%20like%20to%20know%20about%20availability." target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
    <svg viewBox="0 0 32 32" width="28" height="28"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.9 9.9 5.1 16 5.1S27 9.9 27 15.9s-4.9 10.5-11 10.5zm6-7.8c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2l-1 1.3c-.2.2-.4.3-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.5c-.3-.7-.5-.6-.8-.6h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.9 1.1 3.5.9 4.1.8.6-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.2-.3-.3-.7-.5z"/></svg>
    <span>Chat with us</span>
  </a>`;

  document.body.insertAdjacentHTML("afterbegin", SPRITES + LOADER + TRANSITION + CHROME);
  document.body.insertAdjacentHTML("beforeend", FOOTER);
  document.documentElement.classList.remove("is-cover");

  window.HAVANNA = { firstVisit, page };
})();
