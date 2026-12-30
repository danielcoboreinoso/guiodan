/* GuioDan — interacciones mínimas y sin dependencias */

document.addEventListener('DOMContentLoaded', function () {
  // Año automático en el pie
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Menú móvil
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      toggle.textContent = open ? '×' : '☰';
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a') && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menú');
        toggle.textContent = '☰';
      }
    });
  }

  // Visor de imágenes a pantalla completa
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbImg = document.getElementById('lightbox-img');
    var lbCaption = document.getElementById('lightbox-caption');
    var lbClose = lightbox.querySelector('.lightbox-close');
    var lastFocused = null;

    function openLightbox(trigger) {
      var src = trigger.getAttribute('href') || trigger.getAttribute('src');
      if (!src || !lbImg) return;
      var innerImg = trigger.querySelector('img');
      lastFocused = trigger;
      lbImg.src = src;
      lbImg.alt = innerImg ? innerImg.alt : '';
      if (lbCaption) lbCaption.textContent = trigger.getAttribute('data-caption') || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      if (lbImg) lbImg.src = '';
      document.body.style.overflow = '';
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    document.querySelectorAll('[data-lightbox]').forEach(function (trigger) {
      trigger.addEventListener('click', function (event) {
        event.preventDefault();
        openLightbox(trigger);
      });
    });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox || (event.target instanceof Element && event.target.closest('.lightbox-close'))) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  // Ventana de personajes
  var castTriggers = document.querySelectorAll('[data-cast]');
  if (castTriggers.length) {
    var castOpenModal = null;
    var castLastFocused = null;

    function openCast(trigger) {
      var modal = document.getElementById(trigger.getAttribute('data-cast'));
      if (!modal) return;
      castOpenModal = modal;
      castLastFocused = trigger;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      var castClose = modal.querySelector('.lightbox-close');
      if (castClose) castClose.focus();
    }

    function closeCast() {
      if (!castOpenModal) return;
      castOpenModal.hidden = true;
      castOpenModal = null;
      document.body.style.overflow = '';
      if (castLastFocused && castLastFocused.focus) castLastFocused.focus();
    }

    castTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openCast(trigger);
      });
    });

    document.querySelectorAll('.lightbox--cast').forEach(function (modal) {
      modal.addEventListener('click', function (event) {
        if (event.target === modal || (event.target instanceof Element && event.target.closest('.lightbox-close'))) {
          closeCast();
        }
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && castOpenModal && !castOpenModal.hidden) closeCast();
    });
  }

  // Descarga protegida por clave
  var downloadTriggers = document.querySelectorAll('[data-download]');
  if (downloadTriggers.length) {
    var downloadOpenModal = null;
    var downloadLastFocused = null;
    var downloadAttempts = 3;
    var downloadLocked = false;
    var downloadActiveTrigger = null;

    var numberWords = {
      1: 'uno', 2: 'dos', 3: 'tres', 4: 'cuatro', 5: 'cinco',
      6: 'seis', 7: 'siete', 8: 'ocho', 9: 'nueve', 10: 'diez',
      11: 'once', 12: 'doce', 13: 'trece', 14: 'catorce', 15: 'quince'
    };

    function generarClave(numero, letraFormato) {
      var word = numberWords[numero];
      if (!word || !letraFormato) return '';
      var letter = String(letraFormato).toUpperCase();
      // Intercala la letra del formato ENTRE las letras del número (uno + C = uCnCo)
      return word.split('').join(letter);
    }

    function setDownloadFeedback(message, state) {
      var feedback = document.getElementById('download-feedback');
      if (!feedback) return;
      feedback.textContent = message || '';
      feedback.className = 'download-feedback' + (state ? ' is-' + state : '');
    }

    function setDownloadAttempts(value) {
      var attempts = document.getElementById('download-attempts');
      if (attempts) attempts.textContent = String(value);
    }

    function prepareDownloadForm() {
      var form = document.getElementById('download-form');
      var input = document.getElementById('download-key');
      var submit = document.querySelector('#download-form .download-submit');
      setDownloadAttempts(downloadAttempts);
      if (form) form.reset();
      if (input) {
        input.value = '';
        input.disabled = downloadLocked;
      }
      if (submit) submit.disabled = downloadLocked;
      if (downloadLocked) {
        setDownloadFeedback('Intentos agotados. Recarga la página para intentarlo de nuevo.', 'error');
      } else {
        setDownloadFeedback('', '');
      }
    }

    function openDownload(trigger) {
      var modal = document.getElementById(trigger.getAttribute('data-download'));
      if (!modal) return;
      downloadOpenModal = modal;
      downloadLastFocused = trigger;
      downloadActiveTrigger = trigger;
      prepareDownloadForm();
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      var input = modal.querySelector('#download-key');
      var close = modal.querySelector('.lightbox-close');
      if (input) input.focus();
      else if (close) close.focus();
    }

    function closeDownload() {
      if (!downloadOpenModal) return;
      downloadOpenModal.hidden = true;
      downloadOpenModal = null;
      downloadActiveTrigger = null;
      document.body.style.overflow = '';
      if (downloadLastFocused && downloadLastFocused.focus) downloadLastFocused.focus();
    }

    downloadTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openDownload(trigger);
      });
    });

    document.querySelectorAll('[data-download]').forEach(function (trigger) {
      var modal = document.getElementById(trigger.getAttribute('data-download'));
      if (!modal || modal.dataset.downloadBound) return;
      modal.dataset.downloadBound = 'true';
      modal.addEventListener('click', function (event) {
        if (event.target === modal || (event.target instanceof Element && event.target.closest('.lightbox-close'))) {
          closeDownload();
        }
      });
    });

    var downloadForm = document.getElementById('download-form');
    if (downloadForm) {
      downloadForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (downloadLocked || !downloadActiveTrigger) return;

        var input = document.getElementById('download-key');
        var submit = downloadForm.querySelector('.download-submit');
        var value = input ? input.value.trim() : '';
        var expected = generarClave(
          parseInt(downloadActiveTrigger.getAttribute('data-download-index'), 10),
          downloadActiveTrigger.getAttribute('data-download-format')
        );

        if (!value) {
          setDownloadFeedback('Introduce la clave para continuar.', 'error');
          if (input) input.focus();
          return;
        }

        if (value === expected) {
          downloadAttempts = 3;
          setDownloadAttempts(downloadAttempts);
          setDownloadFeedback('Clave correcta. Iniciando descarga...', 'success');
          var pdf = downloadActiveTrigger.getAttribute('data-download-pdf');
          if (pdf) {
            var link = document.createElement('a');
            link.href = pdf;
            link.download = pdf.split('/').pop();
            document.body.appendChild(link);
            link.click();
            link.remove();
          }
          window.setTimeout(closeDownload, 700);
          return;
        }

        downloadAttempts -= 1;
        setDownloadAttempts(Math.max(downloadAttempts, 0));
        if (downloadAttempts <= 0) {
          downloadLocked = true;
          setDownloadFeedback('Intentos agotados. Recarga la página para intentarlo de nuevo.', 'error');
          if (input) input.disabled = true;
          if (submit) submit.disabled = true;
          return;
        }

        var remaining = downloadAttempts === 1 ? '1 intento' : downloadAttempts + ' intentos';
        setDownloadFeedback('Clave incorrecta. Te quedan ' + remaining + '.', 'error');
        if (input) {
          input.focus();
          input.select();
        }
      });
    }

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && downloadOpenModal && !downloadOpenModal.hidden) closeDownload();
    });
  }

  // Marca el enlace activo según la página actual
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var links = document.querySelectorAll('[data-nav]');
  links.forEach(function (link) {
    var targets = link.getAttribute('data-nav').split(' ');
    if (targets.indexOf(page) !== -1) link.classList.add('is-active');
  });

  // Contador de visitas: suma +1 al entrar en Inicio; en el resto solo muestra el total
  var visitorCounts = document.querySelectorAll('[data-visitor-count]');
  if (visitorCounts.length && typeof fetch === 'function') {
    var counterNs = window.GUIODAN_COUNTER_NAMESPACE || 'guiodan_web';
    var counterKey = window.GUIODAN_COUNTER_KEY || 'visitas_totales';
    var isHome = page === 'index.html';
    var counterUrl = 'https://abacus.jasoncameron.dev/' + (isHome ? 'hit' : 'get') + '/' + counterNs + '/' + counterKey;
    var lastCount = -1;

    fetch(counterUrl, { cache: 'no-store' })
      .then(function (res) {
        if (res.status === 404 && !isHome) return { value: 0 };
        if (!res.ok) throw new Error('Counter unavailable');
        return res.json();
      })
      .then(function (data) {
        var value = Number(data && data.value);
        if (isNaN(value) || value < lastCount) return;
        lastCount = value;
        var formatted = value.toLocaleString('es-ES');
        visitorCounts.forEach(function (el) { el.textContent = formatted; });
      })
      .catch(function () {
        visitorCounts.forEach(function (el) { el.textContent = '—'; });
      });
  }

  // Entrada suave de las secciones al hacer scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }
});
