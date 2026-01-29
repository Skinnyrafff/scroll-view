const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const frameCount = 44;
const images = [];
let imagesLoaded = 0;
let lastScrollFrame = -1;
let animationFrameId = null;

// Ajustar tamaño del canvas basado en viewport
function resizeCanvas() {
  // Usar el tamaño de la primera imagen como referencia si está cargada
  if (images[0] && images[0].complete) {
    const img = images[0];
    const maxWidth = window.innerWidth * 0.6;
    const maxHeight = window.innerHeight * 0.6;
    
    const scale = Math.min(maxWidth / img.width, maxHeight / img.height);
    
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
  } else {
    canvas.width = window.innerWidth * 0.6;
    canvas.height = window.innerHeight * 0.6;
  }
  
  if (lastScrollFrame >= 0) {
    drawFrame(lastScrollFrame);
  }
}

// Cargar todas las imágenes
for (let i = 1; i <= frameCount; i++) {
  const img = new Image();
  img.src = `images/frame_${String(i).padStart(3, "0")}.jpg`;
  img.onload = () => {
    imagesLoaded++;
    console.log(`Loaded: ${imagesLoaded}/${frameCount}`);
  };
  images.push(img);
}

// Dibujar frame en canvas (aspect ratio aware)
function drawFrame(index) {
  const img = images[index];
  
  // Si la imagen no está cargada, no dibujar
  if (!img || !img.complete) return;

  // Dibujar la imagen ocupando todo el canvas (ya está escalado correctamente)
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
}

// Actualizar frame basado en scroll (throttled con RAF)
function updateFrame() {
  const scrollTop = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const scrollFraction = maxScroll > 0 ? scrollTop / maxScroll : 0;
  
  const newFrame = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * frameCount)
  );

  console.log(`Scroll: ${scrollFraction.toFixed(2)} | Frame: ${newFrame} | ImagesLoaded: ${imagesLoaded}`);

  // Redibujar si cambió el frame (sin esperar a que todas las imágenes carguen)
  if (newFrame !== lastScrollFrame) {
    lastScrollFrame = newFrame;
    drawFrame(newFrame);
  }
  
  animationFrameId = null;
}

// Evento scroll con throttling
window.addEventListener("scroll", () => {
  if (!animationFrameId) {
    animationFrameId = requestAnimationFrame(updateFrame);
  }
});

// Cuando se cargue la primera imagen, mostrar
images[0].onload = () => {
  resizeCanvas();
  drawFrame(0);
  lastScrollFrame = 0;
};

// Manejar redimensionamiento de ventana
window.addEventListener("resize", resizeCanvas);

// Animación de aparición de secciones de texto
function handleTextSections() {
  const sections = document.querySelectorAll('.text-section');
  
  sections.forEach(section => {
    const rect = section.getBoundingClientRect();
    const isVisible = rect.top < window.innerHeight * 0.7 && rect.bottom > window.innerHeight * 0.3;
    
    if (isVisible) {
      section.classList.add('visible');
    }
  });
}

window.addEventListener('scroll', handleTextSections);
handleTextSections();

// Inicializar al cargar
resizeCanvas();
