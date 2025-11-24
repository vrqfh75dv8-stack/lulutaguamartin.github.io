const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Scroll suau per als enllaços del menú
const menuLinks = document.querySelectorAll('.main-nav a');

menuLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const targetId = link.getAttribute('href').substring(1);
    const targetSection = document.getElementById(targetId);
    targetSection.scrollIntoView({ behavior: 'smooth' });
  });
});

// Destacar la secció visible al scroll
const sections = document.querySelectorAll('section');

window.addEventListener('scroll', () => {
  let currentSection = '';

  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      currentSection = section.getAttribute('id');
    }
  });

  menuLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href').substring(1) === currentSection) {
      link.classList.add('active');
    }
  });
});

// Animació de títols al fer scroll
const titles = document.querySelectorAll('section h2');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
    }
  });
}, { threshold: 0.3 });

titles.forEach(title => {
  observer.observe(title);
});
document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.main-nav ul');

  if (!navToggle) {
    console.error('No s’ha trobat el botó .nav-toggle');
    return;
  }
  if (!navList) {
    console.error('No s’ha trobat la llista .main-nav ul');
    return;
  }

  navToggle.addEventListener('click', () => {
    const isOpen = navList.classList.toggle('open'); // retorna true si ara està obert
    // actualitza aria
    navToggle.setAttribute('aria-expanded', String(isOpen));
    // canvia icona
    navToggle.textContent = isOpen ? '˚₊‧꒰ა ☆ ໒꒱‧₊˚' : '꒰ა ☆ ໒꒱';
  });

  // Opcional: tancar el menú si es fa clic en un enllaç (mòbil)
  navList.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' && navList.classList.contains('open')) {
      navList.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.textContent = '☰';
    }
  });
});
const videoContainers = document.querySelectorAll('.video-container');

videoContainers.forEach(container => {
  const video = container.querySelector('video');
  const muteBtn = container.querySelector('.mute-toggle');
  const closeBtn = container.querySelector('.close-video');

  // Funció per obrir el vídeo
  const openVideo = () => {
    container.classList.add('open');
    video.controls = true; // Activa controls natius (sobretot per mòbil)
    video.play();
  };

  // Funció per tancar el vídeo
  const closeVideo = () => {
    container.classList.remove('open');
    video.controls = false;
    video.pause();
    video.currentTime = 0; // Reinicia al principi (opcional)
    video.muted = true;    // Torna a silenciar (opcional)
    muteBtn.textContent = '🔇';
  };

  // GESTIÓ DEL CLIC PRINCIPAL (Lògica intel·ligent)
  container.addEventListener('click', (e) => {
    // 1. Si cliquem als botons (Mute o Tancar), ignorem aquest listener
    // perquè els botons ja tenen els seus propis events a sota.
    if (e.target === muteBtn || e.target === closeBtn) return;

    const isOpen = container.classList.contains('open');

    if (!isOpen) {
      // CAS A: El vídeo està tancat -> L'obrim
      openVideo();
    } else {
      // CAS B: El vídeo està obert
      // Si cliquem al propi vídeo, NO tanquem (per permetre pausar/tirar endavant)
      if (e.target === video) {
        return; 
      }
      // Si cliquem al fons negre (l'àrea contenidora), TANQUEM
      closeVideo();
    }
  });

  // Botó TANCAR (només desktop)
  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Evita conflictes
    closeVideo();
  });

  // Botó MUTE (només desktop)
  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  });

  // Inici al segon 47 (metadata)
  video.addEventListener('loadedmetadata', () => {
    video.currentTime = 47;
  });
});


/* -----------------------------------------------------------------
   FONS CYBERNETIC GRID (Interactive)
   ----------------------------------------------------------------- */
const canvas = document.getElementById('cyber-grid');
const ctx = canvas.getContext('2d');
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

let width, height;
let mouse = { x: -1000, y: -1000 }; // Ratolí fora de pantalla inicialment

// CONFIGURACIÓ
const gridSize = 40;      // Mida dels quadrats de la graella
let sphereRad = 250;    // Radi d'influència del ratolí (es pot ajustar segons pantalla)
const gridColor = 'rgba(156, 190, 180, 0.15)'; // El teu color accent molt transparent

// Color violeta per al centre de la deformació (posa aquí el mateix violeta que fas servir al CSS)
const glowColorInner = 'rgba(190, 140, 255, 0.35)';  // centre més suau
const glowColorMid   = 'rgba(190, 140, 255, 0.15)';  // zona intermèdia més discreta

function updateGridConfig() {
  const isMobile = window.innerWidth <= 768;
  // Radi una mica més petit i contingut
  sphereRad = isMobile ? 130 : 200;
}

// Ajustar mida del canvas
function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  updateGridConfig();
}
window.addEventListener('resize', resize);
resize();

if (isTouchDevice) {
  window.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    mouse.x = touch.clientX;
    mouse.y = touch.clientY;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    const touch = e.touches[0];
    mouse.x = touch.clientX;
    mouse.y = touch.clientY;
  }, { passive: true });

  window.addEventListener('touchend', () => {
    // Quan deixes de tocar, envia el "mouse" fora de pantalla per eliminar la deformació
    mouse.x = -1000;
    mouse.y = -1000;
  });
} else {
  // Escriptori: segueix el ratolí
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Ratolí comença fora de pantalla (ja inicialitzat a -1000, -1000),
  // així l'efecte només apareix quan mous el cursor.
}

// Funció matemàtica per calcular la distorsió d'un punt
function getDistortedPoint(x, y) {
  const dx = x - mouse.x;
  const dy = y - mouse.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  // Si el punt està dins del radi del ratolí, el movem
  if (dist < sphereRad) {
    const force = (sphereRad - dist) / sphereRad; // Més fort com més a prop
    // Efecte "Lupa/Fisheye" (allunya els punts del centre)
    const moveX = (dx / dist) * force * 40; 
    const moveY = (dy / dist) * force * 40;
    return { x: x + moveX, y: y + moveY };
  }
  return { x, y };
}

// Dibuixar resplendor violeta suau al voltant del punt de deformació
function drawGlow() {
  // Si el "mouse" està fora de pantalla, no dibuixem resplendor
  if (mouse.x < 0 || mouse.y < 0 || mouse.x > width || mouse.y > height) return;

  const maxRadius = sphereRad * 0.9;
  const gradient = ctx.createRadialGradient(
    mouse.x, mouse.y, 0,
    mouse.x, mouse.y, maxRadius
  );

  // Centre més intens, que es va difuminant de manera "gaussiana" aproximada
  gradient.addColorStop(0, glowColorInner);
  gradient.addColorStop(0.5, glowColorMid);
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; // barreja suau amb la graella
  ctx.fillStyle = gradient;
  ctx.fillRect(mouse.x - maxRadius, mouse.y - maxRadius, maxRadius * 2, maxRadius * 2);
  ctx.restore();
}

// Bucle d'animació
function animate() {
  ctx.clearRect(0, 0, width, height);

  // Primer, resplendor violeta suau al centre de la deformació
  drawGlow();

  ctx.lineWidth = 1;
  ctx.strokeStyle = gridColor;

  // Dibuixar línies Verticals
  for (let x = 0; x <= width; x += gridSize) {
    ctx.beginPath();
    for (let y = 0; y <= height; y += 20) { // Salts de 20px per suavitat
      const point = getDistortedPoint(x, y);
      if (y === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
  }

  // Dibuixar línies Horitzontals
  for (let y = 0; y <= height; y += gridSize) {
    ctx.beginPath();
    for (let x = 0; x <= width; x += 20) {
      const point = getDistortedPoint(x, y);
      if (x === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.stroke();
  }

  requestAnimationFrame(animate);
}

animate();