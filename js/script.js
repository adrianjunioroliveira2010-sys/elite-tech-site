// ============================================
// ELITE TECH — script.js
// ============================================

// Ano no rodapé
document.getElementById('year').textContent = new Date().getFullYear();

// Menu mobile
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');

navToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', isOpen);
});

// Fecha o menu ao clicar em um link (mobile)
nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', false);
  });
});

// ============================================
// Efeito de "digitação" no terminal do hero
// ============================================
const codeLines = [
  'const eliteTech = {',
  '  missao: "sites que geram resultado",',
  '  processo: ["ouvir", "planejar", "construir"],',
  '  entrega: "site no ar, sem enrolação"',
  '};',
  '',
  'eliteTech.iniciarProjeto();'
];

const fullText = codeLines.join('\n');
const typedEl = document.getElementById('typedCode');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduceMotion) {
  typedEl.textContent = fullText;
} else {
  let i = 0;
  function typeChar() {
    if (i <= fullText.length) {
      typedEl.textContent = fullText.slice(0, i);
      i++;
      setTimeout(typeChar, 22);
    }
  }
  typeChar();
}

// ============================================
// Revela seções ao rolar a página
// ============================================
const revealTargets = document.querySelectorAll('.card, .project-card, .about__text, .contact');

revealTargets.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealTargets.forEach(el => observer.observe(el));

// ============================================
// Partículas de fundo (canvas) — estilo circuito
// ============================================
(function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let particles = [];
  let mouse = { x: null, y: null };
  let width, height;

  const PURPLE = [155, 92, 255];
  const RED = [255, 59, 92];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = document.documentElement.scrollHeight;
  }

  function countForWidth(w) {
    if (w < 600) return 35;
    if (w < 1100) return 60;
    return 90;
  }

  function createParticles() {
    const count = countForWidth(width);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
      mix: Math.random()
    }));
  }

  function colorMix(mix, alpha) {
    const c = PURPLE.map((v, i) => Math.round(v + (RED[i] - v) * mix));
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
  }

  function step() {
    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      if (mouse.x !== null) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          p.x -= dx * 0.0025;
          p.y -= dy * 0.0025;
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = colorMix(p.mix, 0.85);
      ctx.fill();
    }

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = colorMix((a.mix + b.mix) / 2, (1 - dist / 130) * 0.35);
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(step);
  }

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY + window.scrollY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });

  resize();
  createParticles();

  if (!reduceMotion) {
    requestAnimationFrame(step);
  } else {
    step();
  }
})();

// ============================================
// Modal do formulário de briefing
// ============================================
(function initFormModal() {
  const modal = document.getElementById('formModal');
  const openTriggers = document.querySelectorAll('[data-open-form]');
  const closeTriggers = modal.querySelectorAll('[data-close-form]');
  const form = document.getElementById('briefingForm');
  const hint = document.getElementById('formHint');
  const copyBtn = document.getElementById('copyBriefing');
  const DEST_EMAIL = 'adrian.junior.dev@gmail.com';

  function openModal() {
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    document.getElementById('f_nome').focus();
  }

  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  openTriggers.forEach(btn => btn.addEventListener('click', openModal));
  closeTriggers.forEach(el => el.addEventListener('click', closeModal));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal();
  });

  function buildSummary(data) {
    return [
      `Novo pedido de orçamento - Elite Tech`,
      ``,
      `Nome: ${data.nome}`,
      `E-mail: ${data.email}`,
      `Telefone: ${data.telefone || 'não informado'}`,
      `Negócio/marca: ${data.empresa}`,
      `Tipo de site: ${data.tipo}`,
      `Prazo desejado: ${data.prazo}`,
      `Orçamento estimado: ${data.orcamento}`,
      ``,
      `Descrição do projeto:`,
      data.descricao
    ].join('\n');
  }

  function getFormData() {
    const fd = new FormData(form);
    const data = {};
    fd.forEach((value, key) => { data[key] = value; });
    return data;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = getFormData();
    const summary = buildSummary(data);
    const subject = encodeURIComponent(`Novo pedido de orçamento - ${data.empresa}`);
    const body = encodeURIComponent(summary);

    window.location.href = `mailto:${DEST_EMAIL}?subject=${subject}&body=${body}`;
    hint.textContent = 'Abrindo seu aplicativo de e-mail... se nada acontecer, use "Copiar resumo" e cole num e-mail manualmente.';
  });

  copyBtn.addEventListener('click', async () => {
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const summary = buildSummary(getFormData());
    try {
      await navigator.clipboard.writeText(summary);
      hint.textContent = `Resumo copiado! Cole num e-mail pra ${DEST_EMAIL}.`;
    } catch {
      hint.textContent = 'Não consegui copiar automaticamente. Selecione e copie o texto manualmente.';
    }
  });
})();

// ============================================
// Portfólio dinâmico (lê data/projects.json)
// ============================================
(function loadPortfolio() {
  const grid = document.getElementById('portfolioGrid');
  if (!grid) return;

  fetch('data/projects.json', { cache: 'no-store' })
    .then(res => {
      if (!res.ok) throw new Error('não foi possível carregar projetos');
      return res.json();
    })
    .then(projects => {
      if (!Array.isArray(projects) || projects.length === 0) return; // mantém os placeholders fixos do HTML

      const cardsHtml = projects.map(p => `
        <article class="project-card">
          <div class="project-card__thumb project-card__thumb--image">
            <img src="${p.imagem}" alt="${p.nome}" loading="lazy">
          </div>
          <div class="project-card__body">
            <h3 class="project-card__title">${p.nome}</h3>
            <p class="project-card__text">${p.descricao}</p>
          </div>
        </article>
      `).join('');

      const placeholdersNeeded = Math.max(0, 3 - projects.length);
      const placeholderHtml = Array.from({ length: placeholdersNeeded }).map(() => `
        <article class="project-card project-card--placeholder">
          <div class="project-card__thumb">
            <span class="project-card__tag">Em breve</span>
          </div>
          <div class="project-card__body">
            <h3 class="project-card__title">Próximo projeto</h3>
            <p class="project-card__text">Reservado pro próximo case da Elite Tech.</p>
          </div>
        </article>
      `).join('');

      grid.innerHTML = cardsHtml + placeholderHtml;

      // reaplica a animação de revelar ao rolar, pros cards novos
      const newCards = grid.querySelectorAll('.project-card');
      newCards.forEach(el => {
        el.classList.add('reveal');
        const obs = new IntersectionObserver((entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        }, { threshold: 0.15 });
        obs.observe(el);
      });
    })
    .catch(() => {
      // Se der erro (ex: abrindo o arquivo local sem servidor), mantém os placeholders do HTML
    });
})();
