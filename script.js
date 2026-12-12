/* ==========================================================================
   قصر الفيصل للاحتفالات — السكربت
   JavaScript خالص بدون أي مكتبات
   ========================================================================== */
(function () {
  'use strict';

  var WHATSAPP_NUMBER = '966555377494';
  var WHATSAPP_BASE = 'https://wa.me/' + WHATSAPP_NUMBER;

  var doc = document;
  var root = doc.documentElement;
  var body = doc.body;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('js');

  function $(selector, scope) { return (scope || doc).querySelector(selector); }
  function $$(selector, scope) { return Array.prototype.slice.call((scope || doc).querySelectorAll(selector)); }

  function whatsappUrl(text) {
    return WHATSAPP_BASE + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  /* ------------------------------------------------------------------------
     شاشة التحميل
     ------------------------------------------------------------------------ */
  function initPreloader() {
    var preloader = $('#preloader');
    function reveal() {
      if (preloader) preloader.classList.add('is-hidden');
      body.classList.add('is-loaded');
    }
    if (reduceMotion) { reveal(); return; }
    var fontsReady = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
    var done = false;
    function once() { if (!done) { done = true; reveal(); } }
    fontsReady.then(function () { setTimeout(once, 450); });
    setTimeout(once, 2200);
  }

  /* ------------------------------------------------------------------------
     الصور المعاد استخدامها (مضمّنة مرة واحدة فقط داخل ملف HTML)
     ------------------------------------------------------------------------ */
  function initImageRefs() {
    $$('img[data-ref]').forEach(function (img) {
      var source = doc.getElementById(img.getAttribute('data-ref'));
      if (source) img.src = source.src;
    });
  }

  /* ------------------------------------------------------------------------
     الترويسة والقائمة
     ------------------------------------------------------------------------ */
  function initHeader() {
    var header = $('#header');
    var nav = $('#nav');
    var toggle = $('#menuToggle');
    var links = $$('.nav__link');
    var fab = $('#fab');
    var ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle('is-scrolled', window.scrollY > 40);
        if (fab) fab.classList.toggle('is-scrolled', window.scrollY > window.innerHeight * 0.5);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setMenu(open) {
      nav.classList.toggle('is-open', open);
      header.classList.toggle('is-menu-open', open);
      body.classList.toggle('is-locked', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    }

    toggle.addEventListener('click', function () {
      setMenu(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1023 && nav.classList.contains('is-open')) setMenu(false);
    });

    /* إبراز رابط القسم الحالي */
    if (!('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (link) { map[link.getAttribute('href').slice(1)] = link; });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.classList.remove('is-active'); });
        var active = map[entry.target.id];
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(map).forEach(function (id) {
      var section = doc.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     عرض صور الواجهة الرئيسية
     ------------------------------------------------------------------------ */
  function initHero() {
    var slides = $$('.hero__slide');
    var dotsWrap = $('#heroDots');
    var ambient = $('#heroAmbient');
    var frame = $('#heroFrame');
    if (!slides.length) return;

    var current = 0;
    var timer = null;
    var INTERVAL = 6500;
    var ambientImgs = [];
    var dots = [];

    slides.forEach(function (slide, index) {
      /* نسخة ضبابية للخلفية */
      var clone = doc.createElement('img');
      clone.src = slide.src;
      clone.alt = '';
      clone.decoding = 'async';
      if (index === 0) clone.className = 'is-active';
      ambient.appendChild(clone);
      ambientImgs.push(clone);

      var dot = doc.createElement('button');
      dot.type = 'button';
      dot.className = 'hero__dot' + (index === 0 ? ' is-active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'الصورة ' + (index + 1) + ' من ' + slides.length);
      dot.setAttribute('aria-selected', String(index === 0));
      dot.addEventListener('click', function () { go(index); restart(); });
      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function go(index) {
      if (index === current) return;
      slides[current].classList.remove('is-active');
      ambientImgs[current].classList.remove('is-active');
      dots[current].classList.remove('is-active');
      dots[current].setAttribute('aria-selected', 'false');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('is-active');
      ambientImgs[current].classList.add('is-active');
      dots[current].classList.add('is-active');
      dots[current].setAttribute('aria-selected', 'true');
    }

    function start() {
      if (reduceMotion || timer) return;
      timer = setInterval(function () { go(current + 1); }, INTERVAL);
    }
    function stop() { clearInterval(timer); timer = null; }
    function restart() { stop(); start(); }

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stop(); else start();
    });
    start();

    /* حركة خفيفة للإطار مع المؤشر (الشاشات الكبيرة فقط) */
    var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (frame && finePointer && !reduceMotion) {
      var hero = $('#home');
      var raf = null;
      hero.addEventListener('mousemove', function (event) {
        if (raf || !body.classList.contains('is-loaded')) return;
        raf = requestAnimationFrame(function () {
          var rect = hero.getBoundingClientRect();
          var x = (event.clientX - rect.left) / rect.width - 0.5;
          var y = (event.clientY - rect.top) / rect.height - 0.5;
          frame.style.transition = 'transform .9s cubic-bezier(.16,1,.3,1)';
          frame.style.transform = 'translate3d(' + (x * -14).toFixed(1) + 'px,' + (y * -10).toFixed(1) + 'px,0)';
          raf = null;
        });
      });
      hero.addEventListener('mouseleave', function () { frame.style.transform = ''; });
    }
  }

  /* ------------------------------------------------------------------------
     ذرّات ذهبية متطايرة في الواجهة
     ------------------------------------------------------------------------ */
  function initDust() {
    var canvas = $('#heroDust');
    if (!canvas || reduceMotion || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var hero = canvas.parentElement;
    var particles = [];
    var width = 0, height = 0, dpr = 1;
    var running = false;
    var rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(46, Math.max(16, width / 30)));
      particles = [];
      for (var i = 0; i < count; i++) particles.push(spawn(true));
    }

    function spawn(anywhere) {
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 10,
        r: 0.5 + Math.random() * 1.5,
        vy: 0.12 + Math.random() * 0.34,
        vx: (Math.random() - 0.5) * 0.18,
        alpha: 0.15 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2
      };
    }

    function frame(time) {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y -= p.vy;
        p.x += p.vx + Math.sin(time / 1800 + p.phase) * 0.12;
        if (p.y < -10) particles[i] = p = spawn(false);
        var twinkle = 0.6 + 0.4 * Math.sin(time / 700 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(234, 215, 166,' + (p.alpha * twinkle).toFixed(3) + ')';
        ctx.fill();
      }
      rafId = requestAnimationFrame(frame);
    }

    function setRunning(state) {
      if (state === running) return;
      running = state;
      if (running) rafId = requestAnimationFrame(frame);
      else cancelAnimationFrame(rafId);
    }

    resize();
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 200);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        setRunning(entries[0].isIntersecting && !doc.hidden);
      }).observe(hero);
    } else {
      setRunning(true);
    }
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) setRunning(false);
      else setRunning(hero.getBoundingClientRect().bottom > 0);
    });
  }

  /* ------------------------------------------------------------------------
     الظهور عند التمرير
     ------------------------------------------------------------------------ */
  function initReveal() {
    var items = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (item) { item.classList.add('is-visible'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (item) { observer.observe(item); });
  }

  /* ------------------------------------------------------------------------
     تصفية معرض الصور
     ------------------------------------------------------------------------ */
  function initGalleryFilter() {
    var chips = $$('.chip[data-filter]');
    var items = $$('.gallery__item');
    if (!chips.length) return;

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var filter = chip.getAttribute('data-filter');
        chips.forEach(function (other) {
          var active = other === chip;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        items.forEach(function (item, index) {
          var show = filter === 'all' || item.getAttribute('data-cat') === filter;
          item.classList.toggle('is-hidden', !show);
          item.classList.remove('is-entering');
          if (show) {
            item.classList.add('is-visible');
            void item.offsetWidth;
            item.style.animationDelay = (index % 6) * 0.05 + 's';
            item.classList.add('is-entering');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     عارض الصور (تكبير)
     ------------------------------------------------------------------------ */
  function initLightbox() {
    var lightbox = $('#lightbox');
    var image = $('#lightboxImg');
    var caption = $('#lightboxCaption');
    var counter = $('#lightboxCounter');
    var closeBtn = $('.lightbox__close', lightbox);
    var prevBtn = $('.lightbox__nav--prev', lightbox);
    var nextBtn = $('.lightbox__nav--next', lightbox);
    if (!lightbox) return;

    var group = [];
    var index = 0;
    var lastFocused = null;
    var closeTimer = null;

    function visible(el) {
      var item = el.closest('.gallery__item');
      return !(item && item.classList.contains('is-hidden'));
    }

    function show(i) {
      index = (i + group.length) % group.length;
      var trigger = group[index];
      var thumb = $('img', trigger);
      image.classList.remove('is-ready');
      setTimeout(function () {
        image.src = thumb.src;
        image.alt = thumb.alt || '';
        caption.textContent = trigger.getAttribute('data-caption') || '';
        counter.textContent = (index + 1) + ' / ' + group.length;
        requestAnimationFrame(function () { image.classList.add('is-ready'); });
      }, 140);
    }

    function open(trigger) {
      var name = trigger.getAttribute('data-lightbox');
      group = $$('[data-lightbox="' + name + '"]').filter(visible);
      lastFocused = trigger;
      clearTimeout(closeTimer);
      lightbox.hidden = false;
      lightbox.classList.toggle('is-single', group.length < 2);
      body.classList.add('is-locked');
      void lightbox.offsetWidth;
      lightbox.classList.add('is-open');
      show(group.indexOf(trigger));
      closeBtn.focus();
    }

    function close() {
      lightbox.classList.remove('is-open');
      body.classList.remove('is-locked');
      closeTimer = setTimeout(function () {
        lightbox.hidden = true;
        image.removeAttribute('src');
      }, 450);
      if (lastFocused) lastFocused.focus({ preventScroll: true });
    }

    function next() { if (group.length > 1) show(index + 1); }
    function prev() { if (group.length > 1) show(index - 1); }

    doc.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-lightbox]');
      if (trigger) { event.preventDefault(); open(trigger); }
    });

    closeBtn.addEventListener('click', close);
    nextBtn.addEventListener('click', next);
    prevBtn.addEventListener('click', prev);
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox || event.target.classList.contains('lightbox__figure')) close();
    });

    doc.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') close();
      /* الاتجاه من اليمين إلى اليسار: السهم الأيسر = التالي */
      else if (event.key === 'ArrowLeft') next();
      else if (event.key === 'ArrowRight') prev();
      else if (event.key === 'Tab') {
        var focusables = [closeBtn, prevBtn, nextBtn].filter(function (el) {
          return getComputedStyle(el).visibility !== 'hidden';
        });
        var position = focusables.indexOf(doc.activeElement);
        event.preventDefault();
        var step = event.shiftKey ? -1 : 1;
        focusables[(position + step + focusables.length) % focusables.length].focus();
      }
    });

    /* السحب على شاشات اللمس */
    var startX = 0, startY = 0;
    lightbox.addEventListener('touchstart', function (event) {
      startX = event.changedTouches[0].clientX;
      startY = event.changedTouches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (event) {
      var dx = event.changedTouches[0].clientX - startX;
      var dy = event.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      if (dx > 0) next(); else prev();
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     روابط واتساب الجاهزة
     ------------------------------------------------------------------------ */
  function initWhatsAppLinks() {
    $$('a[data-wa-text]').forEach(function (link) {
      link.href = whatsappUrl(link.getAttribute('data-wa-text'));
    });

    /* إظهار عبارة الزر العائم لثوانٍ ثم طيّها */
    var fab = $('#fab');
    if (fab && !reduceMotion) {
      setTimeout(function () { fab.classList.add('is-expanded'); }, 3200);
      setTimeout(function () { fab.classList.remove('is-expanded'); }, 9000);
    }
  }

  /* ------------------------------------------------------------------------
     نموذج الحجز ← رسالة واتساب
     ------------------------------------------------------------------------ */
  function initBookingForm() {
    var form = $('#bookingForm');
    if (!form) return;

    var fields = {
      name: $('#fName'),
      phone: $('#fPhone'),
      type: $('#fType'),
      typeOther: $('#fTypeOther'),
      date: $('#fDate'),
      guests: $('#fGuests'),
      notes: $('#fNotes')
    };
    var otherWrap = $('#otherTypeField');
    var hijriHint = $('#hijriHint');
    var status = $('#formStatus');
    var statusLink = $('#formStatusLink');

    /* تحويل الأرقام العربية والفارسية إلى لاتينية */
    function toLatinDigits(value) {
      return String(value)
        .replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x0660; })
        .replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x06F0; });
    }

    function pad(n) { return (n < 10 ? '0' : '') + n; }

    function parseDate(value) {
      var parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
      if (!parts) return null;
      var date = new Date(+parts[1], +parts[2] - 1, +parts[3], 12);
      return isNaN(date) ? null : date;
    }

    function formatDate(date, locale, options) {
      try { return new Intl.DateTimeFormat(locale, options).format(date); }
      catch (error) { return ''; }
    }
    function gregorian(date) {
      return formatDate(date, 'ar-SA-u-ca-gregory-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
        || pad(date.getDate()) + '/' + pad(date.getMonth() + 1) + '/' + date.getFullYear();
    }
    function hijri(date) {
      return formatDate(date, 'ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
    }

    /* أقل تاريخ مسموح: اليوم */
    var today = new Date();
    var todayIso = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
    fields.date.min = todayIso;

    function setError(input, message) {
      var wrap = input.closest('.field');
      var holder = $('[data-error-for="' + input.id + '"]', form);
      wrap.classList.toggle('has-error', !!message);
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (holder) holder.textContent = message || '';
      return !message;
    }

    var validators = {
      name: function () {
        var value = fields.name.value.trim();
        if (!value) return 'فضلاً أدخل اسمك الكريم.';
        if (value.length < 2) return 'الاسم قصير جداً.';
        return '';
      },
      phone: function () {
        var digits = toLatinDigits(fields.phone.value).replace(/[^\d+]/g, '');
        if (!digits) return 'فضلاً أدخل رقم الجوال.';
        var saudi = /^(?:\+?966|00966|0)?5\d{8}$/.test(digits);
        var international = /^(?:\+|00)\d{8,15}$/.test(digits);
        if (!saudi && !international) return 'أدخل رقم جوال صحيحاً، مثال: 05XXXXXXXX';
        return '';
      },
      type: function () {
        return fields.type.value ? '' : 'فضلاً اختر نوع المناسبة.';
      },
      typeOther: function () {
        if (fields.type.value !== 'مناسبة أخرى') return '';
        return fields.typeOther.value.trim() ? '' : 'فضلاً اذكر نوع المناسبة.';
      },
      date: function () {
        var value = fields.date.value;
        if (!value) return 'فضلاً اختر التاريخ المطلوب.';
        if (!parseDate(value)) return 'التاريخ غير صحيح.';
        if (value < todayIso) return 'اختر تاريخاً قادماً.';
        return '';
      },
      guests: function () {
        var raw = toLatinDigits(fields.guests.value).trim();
        if (!raw) return 'فضلاً أدخل عدد الحضور المتوقع.';
        var count = Number(raw);
        if (!Number.isInteger(count) || count < 1) return 'أدخل عدداً صحيحاً أكبر من صفر.';
        if (count > 5000) return 'فضلاً تأكد من عدد الحضور.';
        return '';
      }
    };

    function validate(name) { return setError(fields[name], validators[name]()); }

    Object.keys(validators).forEach(function (name) {
      var input = fields[name];
      input.addEventListener('blur', function () { validate(name); });
      input.addEventListener('input', function () {
        if (input.closest('.field').classList.contains('has-error')) validate(name);
      });
      input.addEventListener('change', function () {
        if (input.closest('.field').classList.contains('has-error')) validate(name);
      });
    });

    /* حقل «مناسبة أخرى» */
    function syncOther() {
      var other = fields.type.value === 'مناسبة أخرى';
      otherWrap.hidden = !other;
      if (!other) { fields.typeOther.value = ''; setError(fields.typeOther, ''); }
    }
    fields.type.addEventListener('change', syncOther);

    /* الموافق بالتقويم الهجري */
    function syncHijri() {
      var date = parseDate(fields.date.value);
      var text = date ? hijri(date) : '';
      hijriHint.textContent = text ? 'الموافق ' + text : '';
    }
    fields.date.addEventListener('change', syncHijri);
    fields.date.addEventListener('input', syncHijri);

    /* اختيار نوع المناسبة من بطاقات قسم المناسبات */
    $$('[data-event]').forEach(function (link) {
      link.addEventListener('click', function () {
        fields.type.value = link.getAttribute('data-event');
        syncOther();
        setError(fields.type, '');
      });
    });

    function buildMessage() {
      var date = parseDate(fields.date.value);
      var hijriText = hijri(date);
      var type = fields.type.value === 'مناسبة أخرى' ? fields.typeOther.value.trim() : fields.type.value;
      var notes = fields.notes.value.trim();
      var lines = [
        'السلام عليكم ورحمة الله وبركاته',
        '',
        '*طلب حجز — قصر الفيصل للاحتفالات*',
        '',
        '• الاسم: ' + fields.name.value.trim(),
        '• رقم الجوال: ' + toLatinDigits(fields.phone.value).trim(),
        '• نوع المناسبة: ' + type,
        '• التاريخ المطلوب: ' + gregorian(date) + (hijriText ? ' (الموافق ' + hijriText + ')' : ''),
        '• عدد الحضور: ' + Number(toLatinDigits(fields.guests.value))
      ];
      if (notes) lines.push('• ملاحظات إضافية: ' + notes);
      lines.push('', 'أرجو التكرم بتأكيد توفر الموعد وتزويدي بالتفاصيل. شكراً لكم.');
      return lines.join('\n');
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstInvalid = null;
      Object.keys(validators).forEach(function (name) {
        if (!validate(name) && !firstInvalid) firstInvalid = fields[name];
      });
      if (firstInvalid) {
        status.hidden = true;
        firstInvalid.focus();
        return;
      }

      var url = whatsappUrl(buildMessage());
      statusLink.href = url;
      status.hidden = false;

      var opened = window.open(url, '_blank');
      if (opened) opened.opener = null;
      else window.location.href = url;
    });
  }

  /* ------------------------------------------------------------------------
     متفرقات
     ------------------------------------------------------------------------ */
  function initMisc() {
    var year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     التشغيل
     ------------------------------------------------------------------------ */
  function init() {
    initImageRefs();
    initPreloader();
    initHeader();
    initHero();
    initDust();
    initReveal();
    initGalleryFilter();
    initLightbox();
    initWhatsAppLinks();
    initBookingForm();
    initMisc();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
