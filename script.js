// --- 1. Inicialización de la Animación de Texto de la Portada ---
const palabras = ["Al Siguiente Nivel", "Futuro de la Tecnología", "Máximo Rendimiento", "Hogar Seguro"];
let palabraIndex = 0;
const targetTexto = document.getElementById('dynamic-text');

setInterval(() => {
    targetTexto.style.opacity = 0;
    targetTexto.style.transform = 'translateY(10px)';
    setTimeout(() => {
        palabraIndex = (palabraIndex + 1) % palabras.length;
        targetTexto.innerText = palabras[palabraIndex];
        targetTexto.style.opacity = 1;
        targetTexto.style.transform = 'translateY(0)';
    }, 500);
}, 3800);


// --- 2. Motor de Física Interactiva del Fondo (Canvas de Partículas) ---
const canvas = document.getElementById('hero-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouse = { x: null, y: null, radius: 120 };

function initCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    particles = [];
    const numParticles = Math.floor((canvas.width * canvas.height) / 12000);
    for (let i = 0; i < numParticles; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 1.8 + 0.6,
            speedX: (Math.random() - 0.5) * 0.4,
            speedY: (Math.random() - 0.5) * 0.4
        });
    }
}

window.addEventListener('resize', initCanvas);
window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});
window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
});

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
        let p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;

        // Rebotes perimetrales suaves
        if (p.x < 0 || p.x > canvas.width) p.speedX *= -1;
        if (p.y < 0 || p.y > canvas.height) p.speedY *= -1;

        // Repulsión física suave con el puntero del mouse
        if (mouse.x !== null && mouse.y !== null) {
            let dx = p.x - mouse.x;
            let dy = p.y - mouse.y;
            let dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < mouse.radius) {
                let force = (mouse.radius - dist) / mouse.radius;
                p.x += (dx / dist) * force * 1.8;
                p.y += (dy / dist) * force * 1.8;
            }
        }

        // Dibujar partículas
        ctx.fillStyle = 'rgba(10, 135, 130, 0.55)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Conexiones de redes de energía
        for (let j = i + 1; j < particles.length; j++) {
            let p2 = particles[j];
            let dist = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
            if (dist < 110) {
                ctx.strokeStyle = `rgba(31, 92, 130, ${0.22 * (1 - dist / 110)})`;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animate);
}

window.onload = function() {
    initCanvas();
    animate();
};


// --- 3. Efectos de Spotlight e Iluminación de Tarjetas ---
document.querySelectorAll('.spotlight-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
    });
});


// --- 4. Revelador Dinámico de Scroll (Scroll Reveal Observer) ---
const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
};
const revealObserver = new IntersectionObserver(revealCallback, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => {
    el.classList.add('reveal');
    revealObserver.observe(el);
});


// --- 5. Contadores Dinámicos de Estadísticas Bento Grid ---
const countUpObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const targetVal = parseInt(entry.target.getAttribute('data-target'));
            let currentVal = 0;
            const duration = 2000;
            const increment = targetVal / (duration / 16);
            const updateCount = () => {
                currentVal += increment;
                if (currentVal < targetVal) {
                    entry.target.innerText = Math.floor(currentVal);
                    requestAnimationFrame(updateCount);
                } else {
                    entry.target.innerText = targetVal;
                }
            };
            updateCount();
            observer.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });
document.querySelectorAll('.count-up').forEach(el => countUpObserver.observe(el));


// --- 6. Sistema de Filtros y Buscador del Catálogo ---
let categoriaSeleccionada = 'todos';

function filtrarCategoria(cat, btn) {
    categoriaSeleccionada = cat;
    document.querySelectorAll('.filter-btn').forEach(b => {
        b.classList.remove('active', 'bg-gradient-to-r', 'from-cyanGlow', 'to-blueGlow', 'text-white');
        b.classList.add('text-slate-500', 'hover:text-navy', 'hover:bg-slate-100');
    });
    btn.classList.add('active', 'bg-gradient-to-r', 'from-cyanGlow', 'to-blueGlow', 'text-white');
    btn.classList.remove('text-slate-500', 'hover:text-navy', 'hover:bg-slate-100');
    ejecutarFiltroCombinado();
}

function filtrarYBuscar() {
    ejecutarFiltroCombinado();
}

function ejecutarFiltroCombinado() {
    const query = document.getElementById('buscador').value.toLowerCase();
    const tarjetas = document.querySelectorAll('#contenedor-productos .spotlight-card');
    let visibles = 0;

    tarjetas.forEach(tarjeta => {
        const cat = tarjeta.getAttribute('data-category');
        const titulo = tarjeta.querySelector('h3').innerText.toLowerCase();
        const desc = tarjeta.querySelector('p').innerText.toLowerCase();

        const coincideCategoria = (categoriaSeleccionada === 'todos' || cat === categoriaSeleccionada);
        const coincideBusqueda = (titulo.includes(query) || desc.includes(query));

        if (coincideCategoria && coincideBusqueda) {
            tarjeta.style.display = "flex";
            visibles++;
        } else {
            tarjeta.style.display = "none";
        }
    });

    document.getElementById('no-products').style.display = (visibles === 0) ? "block" : "none";
}


// --- 7. Sistema Desplegable FAQ (Preguntas Frecuentes) ---
function toggleFaq(btn) {
    const panel = btn.nextElementSibling;
    const icon = btn.querySelector('i');

    if (panel.style.maxHeight && panel.style.maxHeight !== '0px') {
        panel.style.maxHeight = '0px';
        icon.style.transform = 'rotate(0deg)';
    } else {
        panel.style.maxHeight = panel.scrollHeight + "px";
        icon.style.transform = 'rotate(180deg)';
    }
}


// --- 8. Barra de Navegación Reactiva al Desplazamiento ---
window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (window.scrollY > 50) {
        header.classList.remove('py-6');
        header.classList.add('py-3');
    } else {
        header.classList.remove('py-3');
        header.classList.add('py-6');
    }
});


// --- 9. Menú Desplegable Móvil ---
document.getElementById('menu-toggle').addEventListener('click', () => {
    const menu = document.getElementById('mobile-menu');
    menu.classList.toggle('hidden');
    menu.classList.toggle('flex');
});


// --- 10. Motor de Configuración y Panel Lateral (Drawer) ---
// Base de Datos adaptada únicamente al Mini UPS Inteligente
const baseDeDatos = {
    ups: { name: "Mini UPS Inteligente", price: 1850, cat: "Energía", icon: "🔋" }
};

let seleccionActual = null;
let costoGarantia = 0;

function abrirConfigurador(id) {
    seleccionActual = baseDeDatos[id];
    costoGarantia = 0;

    // Inyectar datos en el Drawer
    document.getElementById('drawer-prod-icon').innerText = seleccionActual.icon;
    document.getElementById('drawer-prod-cat').innerText = seleccionActual.cat;
    document.getElementById('drawer-prod-name').innerText = seleccionActual.name;
    document.getElementById('drawer-prod-base-price').innerText = "Precio base: RD$ " + seleccionActual.price.toLocaleString();

    // Reiniciar botones de garantía
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('border-cyanGlow', 'bg-cyanGlow/5'));
    document.getElementById('warranty-basic').classList.add('border-cyanGlow', 'bg-cyanGlow/5');

    // Desmarcar complementos
    document.getElementById('addon-cable').checked = false;
    document.getElementById('addon-case').checked = false;

    recalcularTotal();

    // Activar visualmente el panel lateral
    document.getElementById('drawer-overlay').classList.add('active');
    document.getElementById('drawer-panel').classList.add('active');
}

function cerrarConfigurador() {
    document.getElementById('drawer-overlay').classList.remove('active');
    document.getElementById('drawer-panel').classList.remove('active');
}

function seleccionarGarantia(precio) {
    costoGarantia = precio;
    document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('border-cyanGlow', 'bg-cyanGlow/5'));
    if (precio === 0) {
        document.getElementById('warranty-basic').classList.add('border-cyanGlow', 'bg-cyanGlow/5');
    } else {
        document.getElementById('warranty-extended').classList.add('border-cyanGlow', 'bg-cyanGlow/5');
    }
    recalcularTotal();
}

function recalcularTotal() {
    if (!seleccionActual) return;
    let total = seleccionActual.price;
    total += costoGarantia;
    if (document.getElementById('addon-cable').checked) total += 450;
    if (document.getElementById('addon-case').checked) total += 600;

    document.getElementById('drawer-total-price').innerText = "RD$ " + total.toLocaleString();
}

function finalizarOrden() {
    if (!seleccionActual) return;
    let total = seleccionActual.price;
    let msgGarantia = "Básica de fábrica";
    let adicionales = [];

    if (costoGarantia > 0) {
        total += costoGarantia;
        msgGarantia = "Premium Gold (Cobertura Total de 12 Meses Extra)";
    }
    if (document.getElementById('addon-cable').checked) {
        total += 450;
        adicionales.push("Cable de Kevlar Ultra-rápido");
    }
    if (document.getElementById('addon-case').checked) {
        total += 600;
        adicionales.push("Case de Protección Antishock");
    }

    const listaAdicionales = adicionales.length > 0 ? adicionales.join(', ') : 'Ninguno';

    // Componer el mensaje de WhatsApp estructurado y profesional para el comercio
    const textoWhatsApp = `Hola Venxum, me gustaría solicitar la orden del siguiente artículo:\n\n` +
        `📦 *Producto:* ${seleccionActual.name}\n` +
        `🛡️ *Garantía:* ${msgGarantia}\n` +
        `➕ *Complementos:* ${listaAdicionales}\n\n` +
        `💰 *Precio Final:* RD$ ${total.toLocaleString()}\n` +
        `📍 *Envío:* Solicito coordinación de entrega prioritaria.`;

    const linkFinal = `https://wa.me/18096471977?text=${encodeURIComponent(textoWhatsApp)}`;
    window.open(linkFinal, '_blank');
    cerrarConfigurador();
}
