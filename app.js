// =========================================================
// PARTE 1: CATÁLOGO MULTICAPÍTULO, LECTOR CON TEMAS, VOTOS Y COMENTARIOS
// =========================================================

const API_URL = '/api';

const catalogoInicial = [
    {
        _id: '1',
        titulo: '[Aquí va el título del Libro Clásico 1]',
        autor: '[Nombre del Autor Clásico]',
        autorControl: 'SISTEMA',
        derechos: 'Todos los Derechos Reservados',
        tipo: 'Libro Clásico',
        categoria: 'Literatura / Clásicos',
        colorPortada: 'linear-gradient(135deg, #1e1b4b, #4338ca)',
        imagenPortada: '',
        personajes: ['Protagonista 1', 'Personaje Secundario'],
        etiquetas: ['clasico', 'literatura', 'lectura'],
        sinopsis: '[Aquí va una breve sinopsis de dos líneas sobre la trama de este libro clásico.]',
        capitulos: [
            {
                titulo: 'Capítulo I: El comienzo',
                contenido: '[Aquí va el primer párrafo de la obra clásica. Puedes dividir el texto con saltos de línea para que se muestre como párrafos numerados en la hoja de lectura.]\n\n[Aquí va el segundo párrafo del capítulo con el desarrollo de la historia.]'
            },
            {
                titulo: 'Capítulo II: El viaje continúa',
                contenido: '[Este es un ejemplo de segundo capítulo. Puedes cambiar entre capítulos usando el menú desplegable de arriba o los botones al final de la hoja.]'
            }
        ],
        vistas: 142,
        votos: ['24300999'],
        comentarios: [
            { autor: 'Alumno Ejemplo (5°A)', texto: '¡Excelente lectura recomendada para el semestre!', fecha: 'Hoy' }
        ]
    },
    {
        _id: '2',
        titulo: 'Guía de Estudio: Desarrollo Web y MongoDB',
        autor: 'Academia de Programación',
        autorControl: 'SISTEMA',
        derechos: 'Uso Libre Educativo',
        tipo: 'Material de Estudio',
        categoria: 'Programación / Tecnología',
        colorPortada: 'linear-gradient(135deg, #064e3b, #059669)',
        imagenPortada: '',
        personajes: [],
        etiquetas: ['html', 'css', 'mongodb', 'examen'],
        sinopsis: 'Apuntes colaborativos sobre arquitectura Frontend + Backend para el proyecto escolar.',
        capitulos: [
            {
                titulo: 'Unidad 1: Arquitectura Cliente-Servidor',
                contenido: '1. Frontend (HTML, CSS y JavaScript): Es la interfaz visual con la que interactúa el estudiante desde su navegador.\n\n2. Backend (Node.js y Express): Es el servidor intermedio que recibe las peticiones y valida qué usuario tiene permiso de editar.\n\n3. Base de Datos (MongoDB): Almacena de forma permanente los registros de alumnos y el texto de cada historia.'
            },
            {
                titulo: 'Unidad 2: Esquemas y Colecciones en MongoDB',
                contenido: 'En MongoDB los datos se guardan como documentos JSON dentro de colecciones.\n\nCada historia guarda un arreglo de capítulos, un arreglo de votos por Número de Control y la lista de comentarios.'
            }
        ],
        vistas: 115,
        votos: [],
        comentarios: []
    },
    {
        _id: '3',
        titulo: 'Crónicas del Laboratorio 4',
        autor: 'Alumno Ejemplo (5°A)',
        autorControl: '24300999',
        derechos: 'Todos los Derechos Reservados',
        tipo: 'Historia de Estudiante',
        categoria: 'Misterio / Suspenso',
        colorPortada: 'linear-gradient(135deg, #00439c, #0070d1)',
        imagenPortada: '',
        personajes: ['Carlos', 'Sofía'],
        etiquetas: ['escuela', 'misterio', 'suspenso'],
        sinopsis: 'Un relato original escrito por estudiantes sobre un código oculto en los servidores de la escuela.',
        capitulos: [
            {
                titulo: 'Capítulo 1: La última práctica',
                contenido: 'Eran casi las ocho de la noche cuando las pantallas del laboratorio de cómputo parpadearon al mismo tiempo.\n\nNadie recordaba haber dejado ejecutando aquel script, pero en la consola apareció un mensaje dirigido exactamente a su número de control.'
            }
        ],
        vistas: 64,
        votos: [],
        comentarios: []
    }
];

let historias = [];
let usuarioActual = JSON.parse(localStorage.getItem('wattpad213_usuario')) || null;
let historiaSeleccionada = null;
let indiceCapituloActual = 0;
let filtroActual = 'todos';
let tamanoFuentePDF = 18;

// Normalizar historias antiguas para asegurar que siempre tengan arreglo de capítulos, votos y comentarios
function normalizarHistoria(h) {
    if (!h.capitulos || h.capitulos.length === 0) {
        h.capitulos = [{
            titulo: h.subtituloCapitulo || 'Capítulo 1',
            contenido: h.contenido || ''
        }];
    }
    if (!Array.isArray(h.votos)) h.votos = [];
    if (!Array.isArray(h.comentarios)) h.comentarios = [];
    return h;
}

document.addEventListener('DOMContentLoaded', () => {
    cargarHistorias();
    actualizarInterfazUsuario();

    document.getElementById('buscador').addEventListener('input', (e) => {
        renderizarCatalogo(e.target.value.toLowerCase());
    });
});

async function cargarHistorias() {
    try {
        const res = await fetch(`${API_URL}/historias`);
        if (!res.ok) throw new Error('Sin conexión al servidor');
        const data = await res.json();
        historias = (data.length > 0 ? data : catalogoInicial).map(normalizarHistoria);
    } catch (error) {
        const guardadas = JSON.parse(localStorage.getItem('wattpad213_historias'));
        historias = (guardadas || catalogoInicial).map(normalizarHistoria);
    }
    renderizarCatalogo();
    actualizarEstadisticas();
}

function crearTarjetaLibroHTML(libro) {
    const yaLeido = usuarioActual && usuarioActual.librosLeidos?.includes(libro._id);
    const fondoEstilo = libro.imagenPortada
        ? `background-image: url('${libro.imagenPortada}');`
        : `background: ${libro.colorPortada || 'linear-gradient(135deg, #00439c, #0070d1)'};`;
    const etiquetaPrincipal = (libro.etiquetas && libro.etiquetas[0]) ? libro.etiquetas[0] : libro.categoria.toLowerCase();
    const totalVotos = libro.votos ? libro.votos.length : 0;

    const item = document.createElement('div');
    item.className = 'story-item';
    item.onclick = () => abrirLector(libro._id);

    item.innerHTML = `
        <div class="book-cover" style="${fondoEstilo}">
            <div class="cover-badge-top">
                <span class="cover-type">${libro.tipo}</span>
                ${yaLeido ? '<span class="cover-check">✓ Leído</span>' : ''}
            </div>
            <div class="cover-title-box">
                <h4>${libro.titulo}</h4>
                <span class="cover-author">${libro.autor}</span>
            </div>
        </div>
        <div class="story-meta-below">
            <span class="story-tag-pill">#${etiquetaPrincipal}</span>
            <div class="story-stats-mini">
                <span>★ ${totalVotos}</span>
                <span>👁 ${libro.vistas || 0}</span>
            </div>
        </div>
    `;
    return item;
}

function renderizarCatalogo(textoBusqueda = '') {
    const grid = document.getElementById('catalogo-grid');
    grid.innerHTML = '';

    const filtradas = historias.filter(item => {
        const coincideTipo = filtroActual === 'todos' || item.tipo === filtroActual;
        const coincideTexto = item.titulo.toLowerCase().includes(textoBusqueda) ||
                              item.autor.toLowerCase().includes(textoBusqueda) ||
                              item.categoria.toLowerCase().includes(textoBusqueda) ||
                              (item.etiquetas && item.etiquetas.some(t => t.toLowerCase().includes(textoBusqueda)));
        return coincideTipo && coincideTexto;
    });

    filtradas.forEach(libro => grid.appendChild(crearTarjetaLibroHTML(libro)));
}

function filtrarCatalogo(tipo, boton) {
    mostrarVista('inicio');
    filtroActual = tipo;
    document.querySelectorAll('.chip, .nav-link').forEach(b => b.classList.remove('active'));
    if (boton) boton.classList.add('active');
    const busqueda = document.getElementById('buscador').value.toLowerCase();
    renderizarCatalogo(busqueda);
}

// =========================================================
// LECTOR MULTICAPÍTULO + TEMAS + VOTOS + COMENTARIOS
// =========================================================
async function abrirLector(id) {
    historiaSeleccionada = historias.find(h => h._id === id);
    if (!historiaSeleccionada) return;
    normalizarHistoria(historiaSeleccionada);

    indiceCapituloActual = 0;
    historiaSeleccionada.vistas = (historiaSeleccionada.vistas || 0) + 1;

    document.getElementById('lector-etiqueta').textContent = historiaSeleccionada.tipo;
    document.getElementById('lector-titulo-barra').textContent = historiaSeleccionada.titulo;
    document.getElementById('lector-titulo').textContent = historiaSeleccionada.titulo;

    // Llenar selector de capítulos
    const selectorCap = document.getElementById('lector-selector-capitulo');
    selectorCap.innerHTML = '';
    historiaSeleccionada.capitulos.forEach((cap, idx) => {
        const opt = document.createElement('option');
        opt.value = idx;
        opt.textContent = cap.titulo || `Capítulo ${idx + 1}`;
        selectorCap.appendChild(opt);
    });

    // Etiquetas
    const metaBox = document.getElementById('lector-meta-chips');
    metaBox.innerHTML = `<span>${historiaSeleccionada.categoria}</span>`;
    if (historiaSeleccionada.etiquetas) {
        historiaSeleccionada.etiquetas.forEach(tag => {
            metaBox.innerHTML += `<span>#${tag}</span>`;
        });
    }

    // Seguridad de autor (Editar / Eliminar)
    const btnEditar = document.getElementById('btn-editar-actual');
    const btnEliminar = document.getElementById('btn-eliminar-actual');
    const esDueno = usuarioActual && (usuarioActual.noControl === historiaSeleccionada.autorControl);
    const esEditableAbierto = usuarioActual && (historiaSeleccionada.derechos === 'Uso Libre Educativo');

    btnEditar.style.display = (esDueno || esEditableAbierto) ? 'inline-block' : 'none';
    btnEliminar.style.display = esDueno ? 'inline-block' : 'none';

    renderizarCapituloLector();
    actualizarBotonVoto();
    renderizarComentarios();

    document.getElementById('modal-lector').style.display = 'flex';

    try {
        await fetch(`${API_URL}/historias/${id}/vista`, { method: 'PUT' });
    } catch (e) {
        localStorage.setItem('wattpad213_historias', JSON.stringify(historias));
    }
    renderizarCatalogo();
}

function renderizarCapituloLector() {
    const cap = historiaSeleccionada.capitulos[indiceCapituloActual];
    document.getElementById('lector-selector-capitulo').value = indiceCapituloActual;
    document.getElementById('lector-autor').textContent = `Por ${historiaSeleccionada.autor} • ${cap.titulo}`;

    const contenedorParrafos = document.getElementById('lector-contenido');
    contenedorParrafos.innerHTML = '';
    contenedorParrafos.style.fontSize = `${tamanoFuentePDF}px`;

    const parrafos = cap.contenido.split('\n').filter(p => p.trim() !== '');
    parrafos.forEach((texto, idx) => {
        const row = document.createElement('div');
        row.className = 'pdf-paragraph-row';
        row.innerHTML = `
            <p>${texto}</p>
            <span class="para-badge">¶ ${idx + 1}</span>
        `;
        contenedorParrafos.appendChild(row);
    });

    // Botones anterior / siguiente capítulo
    document.getElementById('btn-cap-anterior').style.visibility = indiceCapituloActual > 0 ? 'visible' : 'hidden';
    document.getElementById('btn-cap-siguiente').style.visibility = indiceCapituloActual < (historiaSeleccionada.capitulos.length - 1) ? 'visible' : 'hidden';
    document.getElementById('pdf-scroll-container').scrollTop = 0;
}

function cambiarCapituloLector() {
    indiceCapituloActual = parseInt(document.getElementById('lector-selector-capitulo').value, 10);
    renderizarCapituloLector();
}

function navegarCapitulo(direccion) {
    const nuevo = indiceCapituloActual + direccion;
    if (nuevo >= 0 && nuevo < historiaSeleccionada.capitulos.length) {
        indiceCapituloActual = nuevo;
        renderizarCapituloLector();
    }
}

function cambiarTemaLector(claseTema) {
    const hoja = document.getElementById('hoja-lectura');
    hoja.classList.remove('theme-light', 'theme-sepia', 'theme-dark');
    hoja.classList.add(claseTema);
}

function cambiarTamanoFuente(delta) {
    tamanoFuentePDF = Math.min(26, Math.max(14, tamanoFuentePDF + delta));
    document.getElementById('lector-contenido').style.fontSize = `${tamanoFuentePDF}px`;
}

// --- SISTEMA DE VOTOS (★) ---
function actualizarBotonVoto() {
    const btnVotar = document.getElementById('btn-votar-actual');
    const countSpan = document.getElementById('lector-votos-count');
    const votos = historiaSeleccionada.votos || [];
    countSpan.textContent = votos.length;

    const yaVoto = usuarioActual && votos.includes(usuarioActual.noControl);
    if (yaVoto) {
        btnVotar.classList.add('voted');
    } else {
        btnVotar.classList.remove('voted');
    }
}

async function alternarVotoHistoria() {
    if (!usuarioActual) {
        cerrarModal('modal-lector');
        abrirModalRegistro();
        alert('Inicia sesión con tu Número de Control para votar por las historias.');
        return;
    }

    const control = usuarioActual.noControl;
    const idx = historiaSeleccionada.votos.indexOf(control);
    if (idx === -1) {
        historiaSeleccionada.votos.push(control);
    } else {
        historiaSeleccionada.votos.splice(idx, 1);
    }

    actualizarBotonVoto();
    actualizarEstadisticas();
    renderizarCatalogo();

    try {
        await fetch(`${API_URL}/historias/${historiaSeleccionada._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ votos: historiaSeleccionada.votos })
        });
    } catch (e) {
        localStorage.setItem('wattpad213_historias', JSON.stringify(historias));
    }
}

// --- SISTEMA DE COMENTARIOS ---
function renderizarComentarios() {
    const lista = document.getElementById('lista-comentarios');
    const comentarios = historiaSeleccionada.comentarios || [];
    document.getElementById('contador-comentarios').textContent = comentarios.length;
    lista.innerHTML = '';

    if (comentarios.length === 0) {
        lista.innerHTML = '<p style="opacity:0.6; font-size:0.88rem;">Sé el primero en comentar esta obra.</p>';
        return;
    }

    comentarios.slice().reverse().forEach(c => {
        const div = document.createElement('div');
        div.className = 'comment-card';
        div.innerHTML = `
            <div class="comment-header">
                <span>${c.autor}</span>
                <span>${c.fecha}</span>
            </div>
            <p>${c.texto}</p>
        `;
        lista.appendChild(div);
    });
}

async function publicarComentario(e) {
    e.preventDefault();
    if (!usuarioActual) {
        cerrarModal('modal-lector');
        abrirModalRegistro();
        alert('Inicia sesión con tu Número de Control para comentar.');
        return;
    }

    const input = document.getElementById('input-comentario');
    const texto = input.value.trim();
    if (!texto) return;

    const nuevoComentario = {
        autor: `${usuarioActual.nombre} (${usuarioActual.grupo})`,
        texto,
        fecha: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })
    };

    historiaSeleccionada.comentarios.push(nuevoComentario);
    input.value = '';
    renderizarComentarios();

    try {
        await fetch(`${API_URL}/historias/${historiaSeleccionada._id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ comentarios: historiaSeleccionada.comentarios })
        });
    } catch (e) {
        localStorage.setItem('wattpad213_historias', JSON.stringify(historias));
    }
}
// =========================================================
// PARTE 2: IMAGEN DE PORTADA, MULTICAPÍTULO, PERFIL Y MONGODB
// =========================================================

let personajesTemp = [];
let etiquetasTemp = [];
let capitulosTemp = [];
let indiceCapituloEstudio = 0;
let imagenPortadaTemp = '';

// --- GESTIÓN DE VISTAS Y MODALES ---
function mostrarVista(vista) {
    document.getElementById('vista-inicio').style.display = vista === 'inicio' ? 'block' : 'none';
    document.getElementById('vista-perfil').style.display = vista === 'perfil' ? 'block' : 'none';
    document.getElementById('vista-estudio').style.display = vista === 'estudio' ? 'block' : 'none';
    window.scrollTo(0, 0);
}

function abrirModalRegistro() {
    document.getElementById('modal-registro').style.display = 'flex';
}

function cerrarModal(idModal) {
    document.getElementById(idModal).style.display = 'none';
}

// --- REGISTRO E INICIO DE SESIÓN ---
document.getElementById('form-registro').addEventListener('submit', async (e) => {
    e.preventDefault();

    const datosAlumno = {
        noControl: document.getElementById('reg-control').value.trim(),
        nombre: document.getElementById('reg-nombre').value.trim(),
        grupo: document.getElementById('reg-grupo').value.trim(),
        especialidad: document.getElementById('reg-especialidad').value.trim(),
        password: document.getElementById('reg-password').value
    };

    try {
        const res = await fetch(`${API_URL}/estudiantes/registro`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosAlumno)
        });
        if (!res.ok) throw new Error('Error en servidor');
        usuarioActual = await res.json();
    } catch (error) {
        usuarioActual = { ...datosAlumno, librosLeidos: [] };
    }

    localStorage.setItem('wattpad213_usuario', JSON.stringify(usuarioActual));
    actualizarInterfazUsuario();
    actualizarEstadisticas();
    renderizarCatalogo();
    cerrarModal('modal-registro');
    alert(`¡Sesión iniciada como ${usuarioActual.nombre} (${usuarioActual.noControl})!`);
});

function cerrarSesion() {
    if (!confirm('¿Deseas cerrar tu sesión actual?')) return;
    usuarioActual = null;
    localStorage.removeItem('wattpad213_usuario');
    actualizarInterfazUsuario();
    actualizarEstadisticas();
    renderizarCatalogo();
    mostrarVista('inicio');
}

function actualizarInterfazUsuario() {
    const authGroup = document.getElementById('auth-buttons');
    const userNav = document.getElementById('user-profile-nav');
    const landingHero = document.getElementById('landing-hero');
    const statAlumno = document.getElementById('stat-alumno');

    if (usuarioActual) {
        authGroup.style.display = 'none';
        userNav.style.display = 'flex';
        landingHero.style.display = 'none';

        document.getElementById('nombre-usuario-nav').textContent = `${usuarioActual.nombre} • ${usuarioActual.noControl}`;
        document.getElementById('nav-avatar').textContent = usuarioActual.nombre.charAt(0).toUpperCase();
        statAlumno.textContent = `Estudiante: ${usuarioActual.nombre} | No. Control: ${usuarioActual.noControl} | ${usuarioActual.grupo}`;
    } else {
        authGroup.style.display = 'flex';
        userNav.style.display = 'none';
        landingHero.style.display = 'block';
        statAlumno.textContent = 'Regístrate con tu Número de Control para votar, comentar y publicar tus obras.';
    }
}

function actualizarEstadisticas() {
    document.getElementById('contador-total').textContent = historias.length;
    const leidos = usuarioActual?.librosLeidos?.length || 0;
    document.getElementById('contador-leidos').textContent = leidos;

    const votados = usuarioActual
        ? historias.filter(h => h.votos && h.votos.includes(usuarioActual.noControl)).length
        : 0;
    document.getElementById('contador-votados').textContent = votados;
}

// =========================================================
// VISTA DE PERFIL DEL ESTUDIANTE / MI BIBLIOTECA
// =========================================================
function abrirPerfilBiblioteca() {
    if (!usuarioActual) {
        abrirModalRegistro();
        return;
    }

    document.getElementById('perfil-avatar-grande').textContent = usuarioActual.nombre.charAt(0).toUpperCase();
    document.getElementById('perfil-nombre').textContent = usuarioActual.nombre;
    document.getElementById('perfil-meta').textContent = `No. Control: ${usuarioActual.noControl} | Grupo: ${usuarioActual.grupo} | ${usuarioActual.especialidad || 'Estudiante'}`;

    const misObras = historias.filter(h => h.autorControl === usuarioActual.noControl);
    const misLecturas = historias.filter(h => usuarioActual.librosLeidos?.includes(h._id));
    const misVotos = historias.filter(h => h.votos?.includes(usuarioActual.noControl));

    document.getElementById('perfil-num-escritas').textContent = misObras.length;
    document.getElementById('perfil-num-leidas').textContent = misLecturas.length;
    document.getElementById('perfil-num-votadas').textContent = misVotos.length;

    mostrarVista('perfil');
    const primerTab = document.querySelector('.p-tab');
    cambiarTabPerfil('mis-obras', primerTab);
}

function cambiarTabPerfil(tab, boton) {
    document.querySelectorAll('.p-tab').forEach(b => b.classList.remove('active'));
    if (boton) boton.classList.add('active');

    const grid = document.getElementById('perfil-grid');
    grid.innerHTML = '';

    let lista = [];
    let mensajeVacio = '';

    if (tab === 'mis-obras') {
        lista = historias.filter(h => h.autorControl === usuarioActual.noControl);
        mensajeVacio = 'Aún no has publicado ninguna historia. ¡Haz clic en "+ Nueva Historia" para empezar!';
    } else if (tab === 'mis-lecturas') {
        lista = historias.filter(h => usuarioActual.librosLeidos?.includes(h._id));
        mensajeVacio = 'Todavía no has marcado ningún libro como leído.';
    } else if (tab === 'mis-votos') {
        lista = historias.filter(h => h.votos?.includes(usuarioActual.noControl));
        mensajeVacio = 'Aún no has votado (★) por ninguna obra del catálogo.';
    }

    if (lista.length === 0) {
        grid.innerHTML = `<p style="color: var(--ps-text-muted); grid-column: 1 / -1;">${mensajeVacio}</p>`;
        return;
    }

    lista.forEach(libro => grid.appendChild(crearTarjetaLibroHTML(libro)));
}

// --- MARCAR COMO LEÍDO ---
async function marcarComoLeido() {
    if (!usuarioActual) {
        cerrarModal('modal-lector');
        abrirModalRegistro();
        alert('Inicia sesión con tu Número de Control para guardar tu lectura.');
        return;
    }

    if (!usuarioActual.librosLeidos) usuarioActual.librosLeidos = [];

    if (!usuarioActual.librosLeidos.includes(historiaSeleccionada._id)) {
        usuarioActual.librosLeidos.push(historiaSeleccionada._id);

        try {
            await fetch(`${API_URL}/estudiantes/${usuarioActual.noControl}/leer`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ historiaId: historiaSeleccionada._id })
            });
        } catch (e) {}

        localStorage.setItem('wattpad213_usuario', JSON.stringify(usuarioActual));
        actualizarEstadisticas();
        renderizarCatalogo();
        alert('¡Lectura registrada en tu biblioteca!');
    } else {
        alert('Ya habías marcado esta obra como leída.');
    }
}

// =========================================================
// IMAGEN DE PORTADA PERSONALIZADA (OPTIMIZADA EN CANVAS)
// =========================================================
function procesarImagenPortada(event) {
    const archivo = event.target.files[0];
    if (!archivo) return;

    const lector = new FileReader();
    lector.onload = function (e) {
        const img = new Image();
        img.onload = function () {
            const canvas = document.createElement('canvas');
            const maxAncho = 420;
            const escala = maxAncho / img.width;
            canvas.width = maxAncho;
            canvas.height = img.height * escala;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            imagenPortadaTemp = canvas.toDataURL('image/jpeg', 0.8);
            document.getElementById('btn-quitar-img').style.display = 'block';
            actualizarPreviewPortada();
        };
        img.src = e.target.result;
    };
    lector.readAsDataURL(archivo);
}

function quitarImagenPortada() {
    imagenPortadaTemp = '';
    document.getElementById('input-imagen-portada').value = '';
    document.getElementById('btn-quitar-img').style.display = 'none';
    actualizarPreviewPortada();
}

function actualizarPreviewPortada() {
    const titulo = document.getElementById('hist-titulo').value.trim() || 'Historia sin título';
    const color = document.getElementById('hist-color-portada').value;
    const caja = document.getElementById('preview-portada');

    document.getElementById('estudio-header-titulo').textContent = titulo;
    document.getElementById('preview-titulo-portada').textContent = titulo;

    if (imagenPortadaTemp) {
        caja.style.background = 'none';
        caja.style.backgroundImage = `url('${imagenPortadaTemp}')`;
    } else {
        caja.style.backgroundImage = 'none';
        caja.style.background = color;
    }
}

// =========================================================
// ESTUDIO DE CREACIÓN EN 2 PASOS + CAPÍTULOS MÚLTIPLES
// =========================================================
function abrirEstudioCreacion(modoEdicion = false) {
    if (!usuarioActual) {
        abrirModalRegistro();
        alert('Para escribir o editar una historia primero inicia sesión con tu Número de Control.');
        return;
    }

    personajesTemp = [];
    etiquetasTemp = [];
    imagenPortadaTemp = '';
    capitulosTemp = [{ titulo: 'Capítulo 1', contenido: '' }];
    indiceCapituloEstudio = 0;

    document.getElementById('historia-id').value = '';
    document.getElementById('hist-titulo').value = '';
    document.getElementById('hist-sinopsis').value = '';
    document.getElementById('hist-color-portada').value = 'linear-gradient(135deg, #00439c, #0070d1)';
    document.getElementById('input-imagen-portada').value = '';
    document.getElementById('btn-quitar-img').style.display = 'none';
    document.getElementById('estudio-modo-label').textContent = 'Crear nueva historia';

    if (modoEdicion && historiaSeleccionada) {
        const esDueno = usuarioActual.noControl === historiaSeleccionada.autorControl;
        const esLibre = historiaSeleccionada.derechos === 'Uso Libre Educativo';
        if (!esDueno && !esLibre) {
            alert('No tienes permiso para editar la historia de otro estudiante.');
            return;
        }

        document.getElementById('estudio-modo-label').textContent = 'Editando obra existente';
        document.getElementById('historia-id').value = historiaSeleccionada._id;
        document.getElementById('hist-titulo').value = historiaSeleccionada.titulo;
        document.getElementById('hist-sinopsis').value = historiaSeleccionada.sinopsis;
        document.getElementById('hist-tipo').value = historiaSeleccionada.tipo;
        document.getElementById('hist-categoria').value = historiaSeleccionada.categoria;
        document.getElementById('hist-idioma').value = historiaSeleccionada.idioma || 'Español';
        document.getElementById('hist-derechos').value = historiaSeleccionada.derechos || 'Todos los Derechos Reservados';
        document.getElementById('hist-color-portada').value = historiaSeleccionada.colorPortada || 'linear-gradient(135deg, #00439c, #0070d1)';

        if (historiaSeleccionada.imagenPortada) {
            imagenPortadaTemp = historiaSeleccionada.imagenPortada;
            document.getElementById('btn-quitar-img').style.display = 'block';
        }

        personajesTemp = [...(historiaSeleccionada.personajes || [])];
        etiquetasTemp = [...(historiaSeleccionada.etiquetas || [])];
        capitulosTemp = historiaSeleccionada.capitulos.map(c => ({ ...c }));
    }

    renderizarChips('personajes');
    renderizarChips('etiquetas');
    actualizarPreviewPortada();
    cargarCapituloEnEditor(0);
    volverAPasoDetalles();
    mostrarVista('estudio');
}

function editarHistoriaActual() {
    cerrarModal('modal-lector');
    abrirEstudioCreacion(true);
}

function cerrarEstudio() {
    mostrarVista('inicio');
}

function agregarChip(tipo) {
    const inputId = tipo === 'personajes' ? 'input-personaje' : 'input-etiqueta';
    const input = document.getElementById(inputId);
    const valor = input.value.trim();

    if (!valor) return;
    if (tipo === 'personajes') personajesTemp.push(valor);
    else etiquetasTemp.push(valor.replace('#', ''));

    input.value = '';
    renderizarChips(tipo);
}

function eliminarChip(tipo, index) {
    if (tipo === 'personajes') personajesTemp.splice(index, 1);
    else etiquetasTemp.splice(index, 1);
    renderizarChips(tipo);
}

function renderizarChips(tipo) {
    const contenedor = document.getElementById(tipo === 'personajes' ? 'lista-personajes' : 'lista-etiquetas');
    const lista = tipo === 'personajes' ? personajesTemp : etiquetasTemp;
    contenedor.innerHTML = '';

    lista.forEach((item, index) => {
        const chip = document.createElement('div');
        chip.className = 'item-chip';
        chip.innerHTML = `${tipo === 'etiquetas' ? '#' : ''}${item} <span onclick="eliminarChip('${tipo}', ${index})">×</span>`;
        contenedor.appendChild(chip);
    });
}

// --- CONTROL DE CAPÍTULOS EN EL ESTUDIO ---
function guardarCapituloActualEnMemoria() {
    if (!capitulosTemp[indiceCapituloEstudio]) return;
    capitulosTemp[indiceCapituloEstudio].titulo = document.getElementById('hist-subtitulo-capitulo').value.trim() || `Capítulo ${indiceCapituloEstudio + 1}`;
    capitulosTemp[indiceCapituloEstudio].contenido = document.getElementById('hist-contenido').value;
}

function actualizarSelectorCapitulosEstudio() {
    const sel = document.getElementById('estudio-selector-capitulo');
    sel.innerHTML = '';
    capitulosTemp.forEach((cap, idx) => {
        const opt = document.createElement('option');
        opt.value = idx;
        opt.textContent = cap.titulo || `Capítulo ${idx + 1}`;
        sel.appendChild(opt);
    });
    sel.value = indiceCapituloEstudio;
}

function cargarCapituloEnEditor(idx) {
    indiceCapituloEstudio = idx;
    const cap = capitulosTemp[idx];
    document.getElementById('hist-subtitulo-capitulo').value = cap.titulo;
    document.getElementById('hist-contenido').value = cap.contenido;
    actualizarSelectorCapitulosEstudio();
    actualizarContadorPalabras();
}

function cambiarCapituloEnEstudio() {
    guardarCapituloActualEnMemoria();
    const nuevoIdx = parseInt(document.getElementById('estudio-selector-capitulo').value, 10);
    cargarCapituloEnEditor(nuevoIdx);
}

function crearNuevoCapituloEnEstudio() {
    guardarCapituloActualEnMemoria();
    const numNuevo = capitulosTemp.length + 1;
    capitulosTemp.push({ titulo: `Capítulo ${numNuevo}`, contenido: '' });
    cargarCapituloEnEditor(capitulosTemp.length - 1);
}

function irAPasoEscritura() {
    const titulo = document.getElementById('hist-titulo').value.trim();
    if (!titulo) {
        alert('Escribe primero el título de tu obra.');
        return;
    }
    document.getElementById('estudio-paso-1').style.display = 'none';
    document.getElementById('estudio-paso-2').style.display = 'block';
    document.getElementById('btn-siguiente-paso').style.display = 'none';
    document.getElementById('btn-publicar-final').style.display = 'inline-block';
}

function volverAPasoDetalles() {
    guardarCapituloActualEnMemoria();
    document.getElementById('estudio-paso-1').style.display = 'block';
    document.getElementById('estudio-paso-2').style.display = 'none';
    document.getElementById('btn-siguiente-paso').style.display = 'inline-block';
    document.getElementById('btn-publicar-final').style.display = 'none';
}

function actualizarContadorPalabras() {
    const texto = document.getElementById('hist-contenido').value.trim();
    const palabras = texto ? texto.split(/\s+/).length : 0;
    document.getElementById('contador-palabras').textContent = `Capítulo ${indiceCapituloEstudio + 1} (${palabras} Palabras)`;
}

// --- GUARDAR O ACTUALIZAR HISTORIA COMPLETA ---
async function guardarHistoriaCompleta() {
    guardarCapituloActualEnMemoria();
    const idEditando = document.getElementById('historia-id').value;

    const capitulosValidos = capitulosTemp.filter(c => c.contenido.trim() !== '');
    if (capitulosValidos.length === 0) {
        alert('Escribe contenido en al menos un capítulo antes de publicar.');
        return;
    }

    const datosHistoria = {
        titulo: document.getElementById('hist-titulo').value.trim(),
        sinopsis: document.getElementById('hist-sinopsis').value.trim() || 'Sin descripción.',
        tipo: document.getElementById('hist-tipo').value,
        categoria: document.getElementById('hist-categoria').value,
        idioma: document.getElementById('hist-idioma').value,
        derechos: document.getElementById('hist-derechos').value,
        colorPortada: document.getElementById('hist-color-portada').value,
        imagenPortada: imagenPortadaTemp,
        personajes: personajesTemp,
        etiquetas: etiquetasTemp,
        capitulos: capitulosValidos,
        autor: `${usuarioActual.nombre} (${usuarioActual.grupo})`,
        autorControl: usuarioActual.noControl
    };

    try {
        if (idEditando) {
            const res = await fetch(`${API_URL}/historias/${idEditando}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datosHistoria)
            });
            if (!res.ok) throw new Error('Error al actualizar');
        } else {
            const res = await fetch(`${API_URL}/historias`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datosHistoria)
            });
            if (!res.ok) throw new Error('Error al publicar');
        }
        await cargarHistorias();
    } catch (error) {
        if (idEditando) {
            const idx = historias.findIndex(h => h._id === idEditando);
            if (idx !== -1) historias[idx] = { ...historias[idx], ...datosHistoria };
        } else {
            historias.unshift({
                _id: Date.now().toString(),
                ...datosHistoria,
                vistas: 0,
                votos: [],
                comentarios: []
            });
        }
        localStorage.setItem('wattpad213_historias', JSON.stringify(historias));
        renderizarCatalogo();
        actualizarEstadisticas();
    }

    cerrarEstudio();
    alert(idEditando ? '¡Historia actualizada correctamente!' : '¡Tu historia ya está publicada en Wattpad213!');
}

// --- ELIMINAR HISTORIA (SOLO EL AUTOR DUEÑO) ---
async function eliminarHistoriaActual() {
    if (!historiaSeleccionada || !usuarioActual) return;

    if (usuarioActual.noControl !== historiaSeleccionada.autorControl) {
        alert('Solo el autor original puede eliminar esta historia.');
        return;
    }

    const confirmar = confirm(`¿Seguro que deseas eliminar "${historiaSeleccionada.titulo}"? Esta acción no se puede deshacer.`);
    if (!confirmar) return;

    const idBorrar = historiaSeleccionada._id;

    try {
        const res = await fetch(`${API_URL}/historias/${idBorrar}`, {
            method: 'DELETE'
        });
        if (!res.ok) throw new Error('Error en servidor');
        await cargarHistorias();
    } catch (error) {
        historias = historias.filter(h => h._id !== idBorrar);
        localStorage.setItem('wattpad213_historias', JSON.stringify(historias));
        renderizarCatalogo();
        actualizarEstadisticas();
    }

    cerrarModal('modal-lector');
    alert('Historia eliminada correctamente.');
}
// =========================================================
// ASISTENTE IA INTEGRADO (BOT213 - HÍBRIDO API / LOCAL)
// =========================================================

function alternarChatBot() {
    const ventana = document.getElementById('ventana-bot');
    const visible = ventana.style.display === 'flex';
    ventana.style.display = visible ? 'none' : 'flex';
    if (!visible) {
        document.getElementById('input-bot').focus();
    }
}

function enviarSugerenciaBot(texto) {
    document.getElementById('input-bot').value = texto;
    procesarMensajeBot(new Event('submit'));
}

function agregarBurbujaBot(texto, remitente) {
    const contenedor = document.getElementById('bot-mensajes');
    const div = document.createElement('div');
    div.className = `bot-msg ${remitente}`;
    div.innerHTML = texto;
    contenedor.appendChild(div);
    contenedor.scrollTop = contenedor.scrollHeight;
}

async function procesarMensajeBot(e) {
    e.preventDefault();
    const input = document.getElementById('input-bot');
    const pregunta = input.value.trim();
    if (!pregunta) return;

    agregarBurbujaBot(pregunta, 'user');
    input.value = '';

    // 1. Intentar consultar endpoint de IA en el backend (si hay servidor e internet)
    try {
        const res = await fetch(`${API_URL}/ia/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                mensaje: pregunta,
                contextoCatalogo: historias.map(h => `${h.titulo} (${h.tipo}, votos: ${h.votos?.length || 0})`),
                libroAbierto: historiaSeleccionada ? historiaSeleccionada.titulo : null
            })
        });
        if (res.ok) {
            const data = await res.json();
            if (data.respuesta) {
                agregarBurbujaBot(data.respuesta, 'bot');
                return;
            }
        }
    } catch (err) {
        // Si no hay servidor o internet, continúa automáticamente al motor inteligente local
    }

    // 2. Motor Inteligente Local (analiza catálogo, usuario y contexto en tiempo real)
    setTimeout(() => {
        const respuesta = generarRespuestaLocalIA(pregunta.toLowerCase());
        agregarBurbujaBot(respuesta, 'bot');
    }, 350);
}

function generarRespuestaLocalIA(q) {
    const saludoNombre = usuarioActual ? `<strong>${usuarioActual.nombre}</strong>` : 'lector';

    // Saludos
    if (q.includes('hola') || q.includes('buenas') || q.includes('que tal')) {
        return `¡Qué onda, ${saludoNombre}! Actualmente tenemos <strong>${historias.length} obras</strong> en Wattpad213. Pídeme una recomendación, el libro más votado o ideas para escribir.`;
    }

    // Más votado / popular
    if (q.includes('votado') || q.includes('popular') || q.includes('mejor') || q.includes('top')) {
        const ordenadas = [...historias].sort((a, b) => (b.votos?.length || 0) - (a.votos?.length || 0));
        const top = ordenadas[0];
        if (!top) return 'Aún no hay historias en el catálogo.';
        return `🏆 La obra más destacada es <strong>"${top.titulo}"</strong> de ${top.autor}, con <strong>${top.votos?.length || 0} votos (★)</strong> y ${top.vistas || 0} lecturas.`;
    }

    // Recomendar lectura
    if (q.includes('recomienda') || q.includes('leer') || q.includes('libro') || q.includes('historia')) {
        if (historias.length === 0) return 'El catálogo está vacío por ahora. ¡Sé el primero en publicar!';
        const aleatoria = historias[Math.floor(Math.random() * historias.length)];
        return `📖 Te recomiendo leer <strong>"${aleatoria.titulo}"</strong> (${aleatoria.categoria}).<br><em>Sinopsis:</em> ${aleatoria.sinopsis}`;
    }

    // Resumir libro actualmente abierto en el lector
    if (q.includes('resumen') || q.includes('resume') || q.includes('de que trata')) {
        const modalAbierto = document.getElementById('modal-lector').style.display === 'flex';
        if (modalAbierto && historiaSeleccionada) {
            return `📝 <strong>Resumen de "${historiaSeleccionada.titulo}":</strong><br>${historiaSeleccionada.sinopsis}<br>Tiene <strong>${historiaSeleccionada.capitulos.length} capítulo(s)</strong> disponibles.`;
        }
        return 'Abre cualquier libro del catálogo primero y pídeme su resumen para analizarlo.';
    }

    // Generador de ideas creativas para escribir
    if (q.includes('idea') || q.includes('escribir') || q.includes('trama') || q.includes('personaje')) {
        const ideas = [
            '💡 <strong>Idea Sci-Fi Escolar:</strong> Un grupo de programación descubre que el servidor antiguo del laboratorio responde mensajes desde el año 2035.',
            '💡 <strong>Idea de Misterio:</strong> Cada vez que alguien vota una historia en la biblioteca digital, un objeto descrito en el capítulo aparece en el salón.',
            '💡 <strong>Idea de Apuntes:</strong> Crea una "Guía Rápida de Supervivencia para el Examen" con ejemplos reales y etiquetas #examen.'
        ];
        return ideas[Math.floor(Math.random() * ideas.length)];
    }

    // Ayuda sobre funciones de la plataforma
    if (q.includes('como') || q.includes('ayuda') || q.includes('editar') || q.includes('publicar')) {
        return '⚙️ Para publicar o editar: inicia sesión con tu <strong>Número de Control</strong>, pulsa <strong>✍️ Escribir</strong> arriba, sube tu portada y redacta tus capítulos. Solo tú podrás editar o borrar tus propias obras.';
    }

    return `Interesante consulta, ${saludoNombre}. Como asistente de <strong>Wattpad213</strong> puedo ayudarte a:<br>• Buscar el libro más votado<br>• Darte ideas de tramas para escribir<br>• Resumir el libro que tengas abierto en el lector.`;
}