/**
 * LINCHUAN BUILD - Modern Portfolio Core Engine
 * Inspired by @tutuMochi (tutumochi.com / tutuWorld)
 * Canvas Starfield, Scroll Spy, Spotlight Interaction, Micro-animations
 */

(function () {
  'use strict';

  // -------------------------------------------------------------------------
  // 1. Ambient Particle & Starfield Canvas
  // -------------------------------------------------------------------------
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars = [];
    let mouse = { x: -1000, y: -1000, targetX: -1000, targetY: -1000 };
    let isTabActive = true;

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      initStars();
    }

    function initStars() {
      stars = [];
      // Calculate star density based on screen dimensions
      const count = Math.floor((width * height) / 10000);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          originX: Math.random() * width,
          originY: Math.random() * height,
          radius: Math.random() * 1.3 + 0.3,
          baseAlpha: Math.random() * 0.7 + 0.2,
          alpha: Math.random() * 0.7 + 0.2,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          // Color variety: mostly crisp white & electric blue, occasional cyan
          color: Math.random() > 0.35 ? '#ffffff' : (Math.random() > 0.5 ? '#4d74ff' : '#00f0ff'),
          vx: 0,
          vy: 0
        });
      }
    }

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('mousemove', (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      isTabActive = !document.hidden;
      if (isTabActive) requestAnimationFrame(renderCanvas);
    });

    let frame = 0;
    function renderCanvas() {
      if (!isTabActive) return;

      frame++;
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse damping
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        // Twinkle calculation
        s.alpha = s.baseAlpha + Math.sin(frame * s.twinkleSpeed + s.twinkleOffset) * 0.25;
        if (s.alpha < 0.1) s.alpha = 0.1;
        if (s.alpha > 0.95) s.alpha = 0.95;

        // Interactive mouse parallax drift
        const dx = mouse.x - s.x;
        const dy = mouse.y - s.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 180;

        if (dist < maxDist) {
          const force = (1 - dist / maxDist) * 1.2;
          s.vx -= (dx / dist) * force;
          s.vy -= (dy / dist) * force;
        }

        s.vx *= 0.92;
        s.vy *= 0.92;
        s.x += s.vx;
        s.y += s.vy;

        // Subtle slow ambient drift
        s.y -= 0.15;
        if (s.y < 0) s.y = height;
        if (s.x < 0) s.x = width;
        if (s.x > width) s.x = 0;

        // Draw star
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.alpha;
        ctx.fill();

        // Extra subtle glow for larger stars
        if (s.radius > 1.2) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 2.5, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.globalAlpha = s.alpha * 0.2;
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(renderCanvas);
    }

    resizeCanvas();
    requestAnimationFrame(renderCanvas);
  }

  // -------------------------------------------------------------------------
  // 2. Sticky Navbar & Scroll Spy
  // -------------------------------------------------------------------------
  const navbar = document.querySelector('.navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  function handleScroll() {
    const scrollY = window.scrollY;

    // Navbar style on scroll
    if (navbar) {
      if (scrollY > 30) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    // Scroll spy
    let currentSectionId = '';
    sections.forEach((section) => {
      const top = section.offsetTop - 120;
      const height = section.offsetHeight;
      if (scrollY >= top && scrollY < top + height) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // -------------------------------------------------------------------------
  // 3. Interactive Card Spotlight Effect
  // -------------------------------------------------------------------------
  const spotlightCards = document.querySelectorAll('.project-card, .metric-card, .blog-feature-card, .pillar-card, .principle-card');
  spotlightCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    }, { passive: true });
  });

  // -------------------------------------------------------------------------
  // 4. Mobile Drawer Navigation
  // -------------------------------------------------------------------------
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileClose = document.getElementById('mobileClose');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  function openDrawer() {
    if (mobileDrawer) {
      mobileDrawer.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeDrawer() {
    if (mobileDrawer) {
      mobileDrawer.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openDrawer);
  if (mobileClose) mobileClose.addEventListener('click', closeDrawer);
  drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  // -------------------------------------------------------------------------
  // 5. Toast Notification & Copy Actions
  // -------------------------------------------------------------------------
  const toast = document.getElementById('toast');
  let toastTimer = null;

  window.showToast = function (message) {
    if (!toast) return;
    toast.textContent = message || '已复制到剪贴板！';
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  };

  const copyEmailButtons = document.querySelectorAll('.copy-email-btn');
  copyEmailButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const email = btn.getAttribute('data-email') || 'linchuanbuild@outlook.com';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(() => {
          showToast(`已复制邮箱：${email}`);
        }).catch(() => {
          showToast(`邮箱：${email}`);
        });
      } else {
        showToast(`邮箱：${email}`);
      }
    });
  });

})();
