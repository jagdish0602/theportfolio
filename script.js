    (function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var pre = document.getElementById('preloader');
      function killPre() { if (pre && pre.parentNode) { pre.parentNode.removeChild(pre); } }

      // Contact form: opens the visitor's mail app (no backend needed)
      document.getElementById('cform').addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.target;
        var body = 'Name: ' + f.name.value + '\nService: ' + f.service.value + '\n\n' + f.msg.value;
        location.href = 'mailto:info@redescreation.in?subject=' + encodeURIComponent('Project enquiry from ' + f.name.value) + '&body=' + encodeURIComponent(body);
      });

      window.addEventListener('load', function () {
        if (reduce || !window.gsap || !window.ScrollTrigger) { killPre(); return; }
        gsap.registerPlugin(ScrollTrigger);

        /* ---------- smooth scroll (Lenis) ---------- */
        var lenis = null;
        if (window.Lenis) {
          lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
          lenis.on('scroll', ScrollTrigger.update);
          gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
          gsap.ticker.lagSmoothing(0);
          document.querySelectorAll('a[href^="#"]').forEach(function (a) {
            a.addEventListener('click', function (e) {
              var id = a.getAttribute('href');
              var el = id === '#top' ? 0 : document.querySelector(id);
              if (el !== null) { e.preventDefault(); lenis.scrollTo(el, { offset: 0, duration: 1.4 }); }
            });
          });
        }

        /* ---------- scroll progress ---------- */
        gsap.to('#progress', {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.2 }
        });

        /* ---------- custom cursor + magnetic buttons ---------- */
        var cur = document.getElementById('cursor');
        if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
          var cx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
          var cy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
          window.addEventListener('mousemove', function (e) { cx(e.clientX); cy(e.clientY); });
          document.querySelectorAll('[data-cursor]').forEach(function (el) {
            el.addEventListener('mouseenter', function () { cur.querySelector('span').textContent = el.getAttribute('data-cursor'); cur.classList.add('big'); });
            el.addEventListener('mouseleave', function () { cur.classList.remove('big'); });
          });
          document.querySelectorAll('.magnetic').forEach(function (b) {
            var bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'elastic.out(1,0.5)' });
            var by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'elastic.out(1,0.5)' });
            b.addEventListener('mousemove', function (e) {
              var r = b.getBoundingClientRect();
              bx((e.clientX - (r.left + r.width / 2)) * 0.3);
              by((e.clientY - (r.top + r.height / 2)) * 0.3);
            });
            b.addEventListener('mouseleave', function () { bx(0); by(0); });
          });
        }

        /* ---------- hero initial state ---------- */
        gsap.set('.hero h1 .mask > span', { yPercent: 115 });
        gsap.set(['.hero-top', '.hero-script', '.hero .sub', '.hero-loc', '.hero-right'], { y: 24, opacity: 0 });
        gsap.set('#heroPhoto', { clipPath: 'inset(100% 0 0 0)' });

        /* ---------- preloader ---------- */
        var counter = { v: 0 };
        var pc = document.getElementById('pcount');
        var intro = gsap.timeline();
        intro.to(counter, { v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: function () { pc.textContent = Math.round(counter.v); } })
          .to('#preloader .count, #preloader .tag', { y: -36, opacity: 0, duration: 0.45, ease: 'power2.in' })
          .to('#preloader .curtain', { yPercent: -100, duration: 0.95, ease: 'expo.inOut', stagger: { amount: 0.35, from: 'center' }, onComplete: killPre }, '-=0.1')
          .to('.hero h1 .mask > span', { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12 }, '-=0.45')
          .to('#heroPhoto', { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.out' }, '<0.1')
          .to(['.hero-top', '.hero-script', '.hero .sub', '.hero-loc', '.hero-right'], { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, '-=0.8');

        /* hero parallax */
        gsap.to('#heroPhoto img', {
          yPercent: 8, ease: 'none',
          scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
        });

        /* ---------- marquees (speed reacts to scroll) ---------- */
        function marquee(id, dir) {
          var t = document.getElementById(id);
          var half = function () { return t.scrollWidth / 2; };
          var tween = gsap.fromTo(t, { x: dir > 0 ? 0 : function () { return -half(); } },
            { x: dir > 0 ? function () { return -half(); } : 0, duration: 28, ease: 'none', repeat: -1 });
          ScrollTrigger.create({
            trigger: t, start: 'top bottom', end: 'bottom top',
            onUpdate: function (self) {
              gsap.to(tween, { timeScale: 1 + Math.abs(self.getVelocity()) / 600, duration: 0.2, overwrite: true });
              gsap.to(tween, { timeScale: 1, duration: 1, delay: 0.2 });
            }
          });
        }
        marquee('mq1', 1); marquee('mq2', -1);

        /* ---------- section headings: mask reveal ---------- */
        gsap.utils.toArray('h2.big').forEach(function (h) {
          var spans = h.querySelectorAll('.mask > span');
          gsap.from(spans, {
            yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.1,
            scrollTrigger: { trigger: h, start: 'top 85%' }
          });
        });
        gsap.utils.toArray('.eyebrow').forEach(function (e) {
          gsap.from(e, { x: -30, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%' } });
        });

        if (document.querySelector('.tcard .pic')) {
          gsap.fromTo('.tcard .pic',
            { clipPath: 'inset(100% 0 0 0)' },
            {
              clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out',
              scrollTrigger: { trigger: '#teamGrid', start: 'top 82%' }
            }
          );
          gsap.from('.tcard .pic img', {
            scale: 1.12, duration: 1.3, ease: 'expo.out',
            scrollTrigger: { trigger: '#teamGrid', start: 'top 82%' }
          });
        }
        if (document.querySelector('.about-frame')) {
          gsap.fromTo('.about-pic',
            { clipPath: 'inset(100% 0 0 0)' },
            {
              clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: 'expo.out',
              scrollTrigger: { trigger: '.about-frame', start: 'top 80%' }
            }
          );
          gsap.from('.about-pic img', {
            scale: 1.12, duration: 1.3, ease: 'expo.out',
            scrollTrigger: { trigger: '.about-frame', start: 'top 80%' }
          });
          gsap.from('.about-copy > *', {
            y: 32, opacity: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out',
            scrollTrigger: { trigger: '.about-frame', start: 'top 80%' }
          });
        }

        /* ---------- numbers count-up ---------- */
        document.querySelectorAll('[data-count]').forEach(function (el) {
          var o = { v: 0 }, end = parseInt(el.getAttribute('data-count'), 10);
          gsap.to(o, {
            v: end, duration: 2, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v); },
            scrollTrigger: { trigger: el, start: 'top 90%', once: true }
          });
        });
        gsap.from('.numbers > div', {
          opacity: 0, y: 40, stagger: 0.12, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: '.numbers', start: 'top 85%' }
        });
        gsap.from('.overview .grid > div:first-child > *', {
          opacity: 0, y: 30, stagger: 0.12, duration: 0.8,
          scrollTrigger: { trigger: '.overview .grid', start: 'top 85%' }
        });

        /* ---------- desktop-only pinned effects ---------- */
        var mm = gsap.matchMedia();
        /* ---------- vision, mission & values: feature ribbon cards ---------- */
        var rCards = gsap.utils.toArray('#ribbonGrid .ribbon-card');
        if (rCards.length) {
          gsap.from(rCards, {
            y: 45, opacity: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out',
            scrollTrigger: { trigger: '#ribbonGrid', start: 'top 82%' }
          });
          rCards.forEach(function (card) {
            card.addEventListener('mouseenter', function () {
              rCards.forEach(function (c) { c.classList.remove('is-open'); });
              card.classList.add('is-open');
            });
            card.addEventListener('click', function () {
              rCards.forEach(function (c) { c.classList.remove('is-open'); });
              card.classList.add('is-open');
            });
          });
        }

        /* ---------- services: alternating L/R vertical reveal + heading dodge ---------- */
        var sHead = document.querySelector('.services .head h2.big');
        gsap.utils.toArray('.scard').forEach(function (c, i) {
          gsap.from(c, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 86%' } });
          if (sHead && window.innerWidth >= 900) {
            var shiftX = i % 2 === 0 ? '18vw' : '-18vw';
            ScrollTrigger.create({
              trigger: c,
              start: 'top 62%',
              end: 'bottom 38%',
              onEnter: function () { gsap.to(sHead, { x: shiftX, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }); },
              onEnterBack: function () { gsap.to(sHead, { x: shiftX, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }); },
              onLeaveBack: function () { if (i === 0) gsap.to(sHead, { x: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }); }
            });
          }
        });
        gsap.utils.toArray('.services-bg span').forEach(function (row, idx) {
          gsap.fromTo(row,
            { xPercent: idx % 2 === 0 ? 0 : -14 },
            {
              xPercent: idx % 2 === 0 ? -14 : 0,
              ease: 'none',
              scrollTrigger: { trigger: '#services', start: 'top bottom', end: 'bottom top', scrub: true }
            }
          );
        });

        /* ---------- industries: scroll-driven single center card + big bottom name ---------- */
        var indData = [
          { name: 'Education', tag: 'ERP · LMS · Student portals', desc: 'Admissions, academics, exams, fees, LMS and institutional portals.' },
          { name: 'Healthcare', tag: 'HMS · OPD/IPD · NABH-ready', desc: 'Hospital management, OPD/IPD, billing and NABH compliance-ready websites.' },
          { name: 'Hospitality', tag: 'PMS · POS · Booking', desc: 'Bookings, PMS, POS, QR menus, channel manager and guest tools.' },
          { name: 'Real Estate', tag: 'CRM · Virtual tours', desc: 'Listing sites, CRM, 3D virtual tours and project microsites.' },
          { name: 'Retail & Ecommerce', tag: 'Stores · Payments', desc: 'Online stores, catalogues, payments and growth marketing.' },
          { name: 'Finance & Logistics', tag: 'Platforms · Dashboards', desc: 'Secure platforms, tracking, dashboards and automation.' }
        ];
        var indTagEl = document.getElementById('indTag');
        var indDescEl = document.getElementById('indDesc');
        var indNameEl = document.getElementById('indBigName');
        var lastInd = 0;
        if (indTagEl && indDescEl && indNameEl) {
          ScrollTrigger.create({
            trigger: '#industries',
            start: 'top top',
            end: '+=' + (indData.length * 60) + '%',
            pin: true,
            scrub: true,
            onUpdate: function (self) {
              var idx = Math.min(indData.length - 1, Math.floor(self.progress * indData.length));
              if (idx !== lastInd) {
                lastInd = idx;
                indTagEl.textContent = indData[idx].tag;
                indDescEl.textContent = indData[idx].desc;
                indNameEl.textContent = indData[idx].name;
                gsap.fromTo(['#indCard', '#indBigName'], { y: 18, opacity: 0.35 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
              }
            }
          });
        }

        /* ---------- projects: clip-path image reveal + parallax ---------- */
        gsap.utils.toArray('.proj').forEach(function (p, i) {
          var img = p.querySelector('.pimg'), art = p.querySelector('.art');
          var fromInset = i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
          gsap.fromTo(img, { clipPath: fromInset }, {
            clipPath: 'inset(0 0% 0 0%)', duration: 1.4, ease: 'expo.inOut',
            scrollTrigger: { trigger: p, start: 'top 78%' }
          });
          gsap.from(art, { scale: 1.4, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 78%' } });
          gsap.from(p.querySelector('.info').children, {
            y: 40, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out',
            scrollTrigger: { trigger: p, start: 'top 70%' }
          });
        });

        /* ---------- testimonials: stacking cards ---------- */
        var cards = gsap.utils.toArray('.stack-card');
        cards.forEach(function (c, i) {
          if (i < cards.length - 1) {
            gsap.to(c, {
              scale: 0.92, opacity: 0.55, ease: 'none',
              scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 25%', scrub: true }
            });
          }
        });

        /* ---------- team: stagger + grayscale to colour ---------- */
        gsap.from('.tcard', {
          y: 80, opacity: 0, stagger: 0.14, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: '#teamGrid', start: 'top 85%' }
        });
        gsap.utils.toArray('.tcard').forEach(function (c) {
          ScrollTrigger.create({ trigger: c, start: 'top 65%', onEnter: function () { c.classList.add('on'); } });
        });

        /* ---------- blog: alternate left / right ---------- */
        gsap.utils.toArray('.post').forEach(function (p, i) {
          gsap.from(p, {
            x: i % 2 ? 140 : -140, opacity: 0, duration: 1.1, ease: 'expo.out',
            scrollTrigger: { trigger: p, start: 'top 88%' }
          });
        });

        /* ---------- contact: letter-by-letter headline ---------- */
        var bt = document.getElementById('bigTalk');
        function splitChars(node) {
          node.childNodes.forEach(function (n) {
            if (n.nodeType === 3) {
              var f = document.createDocumentFragment();
              n.textContent.split('').forEach(function (ch) {
                var s = document.createElement('span'); s.className = 'ch'; s.textContent = ch === ' ' ? '\u00A0' : ch; f.appendChild(s);
              });
              n.replaceWith(f);
            } else if (n.nodeType === 1) { splitChars(n); }
          });
        }
        splitChars(bt);
        gsap.from('#bigTalk .ch', {
          yPercent: 120, rotate: 8, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.035,
          scrollTrigger: { trigger: '#bigTalk', start: 'top 85%' }
        });
        gsap.from('.cgrid > *', {
          y: 60, opacity: 0, duration: 1, stagger: 0.15, ease: 'power3.out',
          scrollTrigger: { trigger: '.cgrid', start: 'top 85%' }
        });

        ScrollTrigger.refresh();
      });
    })();
