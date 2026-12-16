// Ashu Chat landing page script (plain JavaScript, zero frameworks)

(function () {
  // 1. Wire every Download button to the single APK_LINK defined at the top of index.html
  const apkUrl =
    (typeof window !== 'undefined' && window.APK_LINK) ||
    'https://github.com/Ashuboos/Ashuchat/releases/download/v1.0.0/Ashu.Chat.app.apk';

  const fileName = apkUrl.split('/').pop() || 'Ashu.Chat.app.apk';
  const downloadLinks = document.querySelectorAll('[data-apk-download]');
  downloadLinks.forEach((link) => {
    if (link instanceof HTMLAnchorElement) {
      link.href = apkUrl;
      link.setAttribute('download', fileName);
      link.setAttribute('rel', 'noopener noreferrer');
    }
  });

  // 2. Read version and release notes from /version.json
  const versionEls = document.querySelectorAll('[data-version-info]');

  function renderVersionText(version, notes) {
    versionEls.forEach((el) => {
      el.textContent = '';
      const strong = document.createElement('strong');
      strong.textContent = `Version ${version}`;
      el.appendChild(strong);

      if (notes) {
        el.appendChild(document.createTextNode(` · ${notes}`));
      }
    });
  }

  fetch('/version.json', { cache: 'no-cache' })
    .then((res) => {
      if (!res.ok) {
        throw new Error('Could not load version.json');
      }
      return res.json();
    })
    .then((data) => {
      if (data && typeof data.version === 'string') {
        const notes = typeof data.notes === 'string' ? data.notes : '';
        renderVersionText(data.version, notes);
      } else {
        renderVersionText('1.0.0', 'Latest Android APK');
      }
    })
    .catch(() => {
      renderVersionText('1.0.0', 'Latest Android APK');
    });

  // 3. Handle shared links: /post/<id>, /reel/<id>, /user/<username>
  const path = window.location.pathname.replace(/\/+$/, '');
  const segments = path.split('/').filter(Boolean);

  const deepLinkView = document.getElementById('deep-link-view');
  const deepLinkTitle = document.getElementById('deep-link-title');
  const deepLinkContext = document.getElementById('deep-link-context');
  const landingMain = document.getElementById('landing-main');
  const exploreBtn = document.getElementById('explore-site-btn');

  if (segments.length >= 2 && deepLinkView && landingMain && deepLinkTitle && deepLinkContext) {
    const kind = segments[0].toLowerCase();
    const targetId = decodeURIComponent(segments.slice(1).join('/'));

    let headingText = '';
    let contextText = '';

    if (kind === 'post') {
      headingText = 'Install Ashu Chat to see this post';
      contextText = `Shared post · ${targetId}`;
    } else if (kind === 'reel') {
      headingText = 'Install Ashu Chat to see this reel';
      contextText = `Shared reel · ${targetId}`;
    } else if (kind === 'user') {
      const handle = targetId.startsWith('@') ? targetId : `@${targetId}`;
      headingText = 'Install Ashu Chat to see this profile';
      contextText = `Shared profile · ${handle}`;
    }

    if (headingText) {
      deepLinkTitle.textContent = headingText;
      deepLinkContext.textContent = contextText;
      deepLinkView.classList.add('is-active');
      landingMain.classList.add('is-hidden');
      document.title = `${headingText} — Ashu Chat`;
    }
  }

  if (exploreBtn && deepLinkView && landingMain) {
    exploreBtn.addEventListener('click', () => {
      deepLinkView.classList.remove('is-active');
      landingMain.classList.remove('is-hidden');
      document.title = 'Ashu Chat';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 4. Smooth fade-in on scroll for lower sections
  const revealNodes = document.querySelectorAll('.reveal-on-scroll');
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );

    revealNodes.forEach((node) => observer.observe(node));
  }
})();
