(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Mobile navigation
  const menuToggle = $('#menuToggle');
  const siteNav = $('#siteNav');
  menuToggle?.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    siteNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }));

  // Accent palette toggle: two light, pastel palettes (no dark mode).
  $('#paletteToggle')?.addEventListener('click', () => {
    const warm = document.body.classList.toggle('palette-warm');
    $('#paletteToggle .palette-label').textContent = warm ? 'Blush' : 'Lilac';
    const theme = $('meta[name="theme-color"]');
    if (theme) theme.content = warm ? '#fffbf7' : '#fbf8ff';
  });

  // Reading progress line.
  const progress = $('#scrollProgress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Highlight the current section in the navigation.
  const navLinks = $$('.nav-link');
  const sections = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-32% 0px -58% 0px' });
    sections.forEach(section => observer.observe(section));
  }

  // Expandable education details.
  $$('.expand-button').forEach(button => button.addEventListener('click', () => {
    const panel = button.nextElementSibling;
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    panel.hidden = expanded;
    button.querySelector('span').textContent = expanded ? '＋' : '−';
  }));

  // Skill filters.
  const filterButtons = $$('.filter-button');
  const skillCards = $$('.skill-card');
  filterButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach(item => {
      const selected = item === button;
      item.classList.toggle('selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    skillCards.forEach(card => card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter));
  }));

  // Interest tabs.
  const interestContent = {
    ai: {
      kicker: '01 / INTELLIGENCE & LEARNING', title: 'Artificial intelligence', icon: '✳', art: 'art-ai',
      description: 'I’m curious about how intelligent systems learn from information, recognise patterns and support people in solving real-world problems.',
      caption: 'A field I’m beginning to explore.'
    },
    software: {
      kicker: '02 / BUILDING USEFUL THINGS', title: 'Software engineering', icon: '</>', art: 'art-software',
      description: 'I’m interested in the process of turning ideas into reliable, useful software — from understanding a problem to designing and improving a solution.',
      caption: 'Strong fundamentals come first.'
    },
    robotics: {
      kicker: '03 / MACHINES & THE REAL WORLD', title: 'Robotics & automation', icon: '⌘', art: 'art-robotics',
      description: 'Robotics brings software and physical systems together. I’m looking forward to learning more about automation, sensors and hands-on systems.',
      caption: 'An upcoming programme topic.'
    },
    iot: {
      kicker: '04 / CONNECTED SYSTEMS', title: 'IoT & edge computing', icon: '⌁', art: 'art-iot',
      description: 'Connected devices and edge computing make it possible to process information closer to where it is created. I’m curious about how these systems work together.',
      caption: 'A technology area on my learning list.'
    }
  };
  $$('.interest-tab').forEach(tab => tab.addEventListener('click', () => {
    const item = interestContent[tab.dataset.interest];
    if (!item) return;
    $$('.interest-tab').forEach(other => {
      const active = other === tab;
      other.classList.toggle('active', active);
      other.setAttribute('aria-selected', String(active));
      other.tabIndex = active ? 0 : -1;
    });
    $('#detailKicker').textContent = item.kicker;
    $('#detailTitle').textContent = item.title;
    $('#detailIcon').textContent = item.icon;
    $('#detailDescription').textContent = item.description;
    $('#detailCaption').textContent = item.caption;
    $('#detailArt').className = `detail-art ${item.art}`;
  }));

  // Programme details dialog.
  const programmeDialog = $('#programmeDialog');
  $('.dialog-open')?.addEventListener('click', () => programmeDialog?.showModal());
  $('#dialogDone')?.addEventListener('click', () => programmeDialog?.close());
  programmeDialog?.querySelector('.dialog-close')?.addEventListener('click', () => programmeDialog.close());
  programmeDialog?.addEventListener('click', event => {
    if (event.target === programmeDialog) programmeDialog.close();
  });

  // Copy email to clipboard, with a graceful fallback.
  const copyButton = $('#copyEmail');
  const toast = $('#toast');
  let toastTimer;
  const showToast = message => {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  };
  copyButton?.addEventListener('click', async () => {
    const email = copyButton.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      $('#copyFeedback').textContent = 'Email address copied.';
      showToast('Email copied to clipboard');
    } catch {
      const temporary = document.createElement('textarea');
      temporary.value = email;
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.appendChild(temporary);
      temporary.select();
      const copied = document.execCommand('copy');
      temporary.remove();
      $('#copyFeedback').textContent = copied ? 'Email address copied.' : 'Select and copy the email address above.';
      showToast(copied ? 'Email copied to clipboard' : 'Copy was not available in this browser');
    }
  });
})();
