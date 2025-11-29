/* ===========================================
   Tu Localito Ecológico - script.js
   Funciones generales para todo el sitio
=========================================== */

// ==================== SESIÓN ====================
function getSession() {
  const data = localStorage.getItem("session");
  return data ? JSON.parse(data) : null;
}

function cerrarSesion() {
  localStorage.removeItem("session");
  sessionStorage.removeItem("welcome_shown");
  window.location.href = "index.html";
}

function renderHeaderAuth() {
  const session = getSession();
  const loginLink = document.getElementById("nav-login");
  if (!loginLink) return;

  if (session) {
    loginLink.textContent = `Cerrar sesión (${session.name})`;
    loginLink.href = "#";
    loginLink.onclick = (e) => {
      e.preventDefault();
      cerrarSesion();
    };
  } else {
    loginLink.textContent = "Iniciar sesión";
    loginLink.href = "login.html";
    loginLink.onclick = null;
  }
}

// ==================== PRODUCTOS ====================
function getProductos() {
  // Catálogo ajustado a las imágenes actuales (producto1.jpg ... producto8.jpg)
  return [
    {
      id: 1,
      nombre: "Spray ecológico multiusos",
      descripcion: "Atomizador natural ideal para superficies y textiles.",
      precio: 50,
      imagen: "img/producto1.jpg"
    },
    {
      id: 2,
      nombre: "Bálsamo ecológico en lata",
      descripcion: "Bálsamo versátil para piel seca, elaborado con ingredientes naturales.",
      precio: 35,
      imagen: "img/producto2.jpg"
    },
    {
      id: 3,
      nombre: "Kit de aceites esenciales",
      descripcion: "Set de aceites esenciales para aromaterapia y relajación.",
      precio: 120,
      imagen: "img/producto3.jpg"
    },
    {
      id: 4,
      nombre: "Aceite esencial de lemongrass",
      descripcion: "Aroma cítrico ideal para difusor o masajes con dilución.",
      precio: 25,
      imagen: "img/producto4.jpg"
    },
    {
      id: 5,
      nombre: "Aceite esencial de romero",
      descripcion: "Perfecto para relajación y rutinas de cuidado personal.",
      precio: 85,
      imagen: "img/producto5.jpg"
    },
    {
      id: 6,
      nombre: "Suero facial natural",
      descripcion: "Suero ligero para hidratar y cuidar la piel del rostro.",
      precio: 40,
      imagen: "img/producto6.jpg"
    },
    {
      id: 7,
      nombre: "Agua micelar ecológica",
      descripcion: "Limpia y desmaquilla suavemente sin maltratar tu piel.",
      precio: 70,
      imagen: "img/producto7.jpg"
    },
    {
      id: 8,
      nombre: "Shampoo de bergamota",
      descripcion: "Shampoo suave con aroma cítrico, ideal para uso diario.",
      precio: 90,
      imagen: "img/producto8.jpg"
    }
  ];
}


// ==================== CARRITO (helpers) ====================
function obtenerCarrito() {
  return JSON.parse(localStorage.getItem("carrito")) || [];
}

function guardarCarrito(carrito) {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function calcularTotalItems(carrito) {
  return carrito.reduce((sum, item) => sum + item.cantidad, 0);
}

function actualizarIndicadorCarrito() {
  const badge = document.getElementById("cartBadge");
  if (!badge) return;

  const carrito = obtenerCarrito();
  const totalItems = calcularTotalItems(carrito);

  if (totalItems > 0) {
    badge.textContent = `Carrito: ${totalItems}`;
    badge.classList.remove("is-hidden");
  } else {
    badge.classList.add("is-hidden");
  }
}

function mostrarToastCarrito(mensaje) {
  const toast = document.getElementById("cartToast");
  if (!toast) return;

  toast.textContent = mensaje;
  toast.classList.remove("is-hidden");
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 1800);

  setTimeout(() => {
    toast.classList.add("is-hidden");
  }, 2200);
}

// ==================== TIENDA ====================
function setupTienda() {
  const contenedorProductos = document.getElementById("productos");
  const carritoDiv = document.getElementById("carrito");
  const totalP = document.getElementById("total");
  const btnFinalizar = document.getElementById("finalizar");

  if (!contenedorProductos || !carritoDiv || !totalP || !btnFinalizar) {
    // No estamos en tienda, solo actualizamos indicador por si hay carrito
    actualizarIndicadorCarrito();
    return;
  }

  const productos = getProductos();

  function renderProductos() {
    contenedorProductos.innerHTML = "";
    productos.forEach((p) => {
      const card = document.createElement("div");
      card.className = "producto";
      card.innerHTML = `
        <img src="${p.imagen}" alt="${p.nombre}">
        <h3>${p.nombre}</h3>
        <p>${p.descripcion}</p>
        <p><strong>$${p.precio}</strong></p>
        <button data-id="${p.id}">Agregar al carrito</button>
      `;
      contenedorProductos.appendChild(card);
    });
  }

  function renderCarrito() {
    const carrito = obtenerCarrito();
    carritoDiv.innerHTML = "";
    let total = 0;

    carrito.forEach((item) => {
      total += item.precio * item.cantidad;
      const div = document.createElement("div");
      div.className = "item-carrito";
      div.innerHTML = `
        <span class="item-nombre">${item.nombre}</span>
        <div class="controles-carrito">
          <button class="btn-cantidad menos" data-id="${item.id}">-</button>
          <span class="cantidad">${item.cantidad}</span>
          <button class="btn-cantidad mas" data-id="${item.id}">+</button>
          <button class="eliminar" data-id="${item.id}" aria-label="Eliminar producto">
            🗑️
          </button>
        </div>
        <span class="precio">$${item.precio * item.cantidad}</span>
      `;
      carritoDiv.appendChild(div);
    });

    totalP.textContent = carrito.length ? `Total: $${total}` : "Tu carrito está vacío.";
    actualizarIndicadorCarrito();
  }

  function agregarAlCarrito(id) {
    const carrito = obtenerCarrito();
    const prod = productos.find((p) => p.id === id);
    if (!prod) return;

    const existente = carrito.find((item) => item.id === id);
    if (existente) {
      existente.cantidad++;
    } else {
      carrito.push({ ...prod, cantidad: 1 });
    }
    guardarCarrito(carrito);
    renderCarrito();
    mostrarToastCarrito("Producto agregado al carrito 🛒");
  }

  function modificarCantidad(id, delta) {
    const carrito = obtenerCarrito();
    const item = carrito.find((p) => p.id === id);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
      const filtrado = carrito.filter((p) => p.id !== id);
      guardarCarrito(filtrado);
    } else {
      guardarCarrito(carrito);
    }
    renderCarrito();
  }

  function eliminarProducto(id) {
    const carrito = obtenerCarrito().filter((p) => p.id !== id);
    guardarCarrito(carrito);
    renderCarrito();
  }

  // Eventos
  contenedorProductos.addEventListener("click", (e) => {
    if (e.target.tagName === "BUTTON") {
      const id = parseInt(e.target.getAttribute("data-id"));
      agregarAlCarrito(id);
    }
  });

  carritoDiv.addEventListener("click", (e) => {
    const id = parseInt(e.target.getAttribute("data-id"));
    if (!id) return;

    if (e.target.classList.contains("menos")) {
      modificarCantidad(id, -1);
    } else if (e.target.classList.contains("mas")) {
      modificarCantidad(id, +1);
    } else if (e.target.classList.contains("eliminar")) {
      eliminarProducto(id);
    }
  });

  btnFinalizar.addEventListener("click", () => {
    const carrito = obtenerCarrito();
    if (!carrito.length) {
      alert("Tu carrito está vacío.");
      return;
    }
    alert("✅ ¡Gracias por tu compra! Tu pedido ha sido procesado correctamente.");
    localStorage.removeItem("carrito");
    renderCarrito();
  });

  // Inicializar
  renderProductos();
  renderCarrito();
}

// ==================== CHAT FLOTANTE ====================
function setupChat() {
  const btnChat = document.getElementById("chatBtn");
  const chatBox = document.getElementById("chatBox");
  const chatClose = document.getElementById("chatClose");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const chatMessages = document.getElementById("chatMessages");

  if (!btnChat || !chatBox || !chatForm || !chatInput || !chatMessages || !chatClose) return;

  btnChat.addEventListener("click", () => chatBox.classList.toggle("is-hidden"));
  chatClose.addEventListener("click", () => chatBox.classList.add("is-hidden"));

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = chatInput.value.trim();
    if (!msg) return;
    agregarMensajeChat(msg, "me");
    chatInput.value = "";

    setTimeout(() => {
      agregarMensajeChat("Gracias por tu mensaje 😊 pronto te responderemos.", "bot");
    }, 800);
  });

  function agregarMensajeChat(texto, tipo) {
    const div = document.createElement("div");
    div.className = `chat-msg ${tipo}`;
    div.textContent = texto;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
}

// ==================== FAQ (preguntas frecuentes) ====================
function setupFaqSearch() {
  const buscar = document.getElementById("buscarPregunta");
  const contenedor = document.getElementById("faqList");
  if (!buscar || !contenedor) return;

  const preguntas = contenedor.querySelectorAll("details");

  buscar.addEventListener("input", () => {
    const texto = buscar.value.toLowerCase();
    preguntas.forEach((det) => {
      const match = det.textContent.toLowerCase().includes(texto);
      det.style.display = match ? "block" : "none";
    });
  });
}

// ==================== FORMULARIO DE CONTACTO ====================
function setupContactoForm() {
  const form = document.getElementById("formContacto");
  if (!form) return;

  const confirmacion = document.getElementById("confirmacion");
  const erroresBox = document.getElementById("erroresContacto");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = form.nombre.value.trim();
    const correo = form.correo.value.trim();
    const asunto = form.asunto.value.trim();
    const mensaje = form.mensaje.value.trim();

    const errores = [];

    if (nombre.length < 3) errores.push("El nombre debe tener al menos 3 caracteres.");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(correo)) errores.push("Ingresa un correo electrónico válido.");
    if (asunto.length < 3) errores.push("El asunto debe tener al menos 3 caracteres.");
    if (mensaje.length < 10) errores.push("El mensaje debe tener al menos 10 caracteres.");

    if (errores.length) {
      if (erroresBox) {
        erroresBox.innerHTML = "<ul>" + errores.map(e => `<li>${e}</li>`).join("") + "</ul>";
        erroresBox.classList.remove("is-hidden");
      }
      if (confirmacion) confirmacion.classList.add("is-hidden");
      return;
    }

    if (erroresBox) {
      erroresBox.classList.add("is-hidden");
      erroresBox.innerHTML = "";
    }

    // Simular "envío" guardando en localStorage
    const almacenados = JSON.parse(localStorage.getItem("contactMessages") || "[]");
    almacenados.push({ nombre, correo, asunto, mensaje, fecha: new Date().toISOString() });
    localStorage.setItem("contactMessages", JSON.stringify(almacenados));

    if (confirmacion) {
      confirmacion.classList.remove("is-hidden");
      setTimeout(() => confirmacion.classList.add("is-hidden"), 4000);
    }

    form.reset();
  });
}

// ==================== LOGIN ====================
function setupLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  const error = document.getElementById("loginError");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("correo").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
      if (error) {
        error.textContent = "Por favor ingresa tu correo y contraseña.";
        error.classList.remove("is-hidden");
        setTimeout(() => error.classList.add("is-hidden"), 4000);
      }
      return;
    }

    const users = [
      { email: "admin@localito.com", pass: "12345", role: "admin", name: "Administrador" },
      { email: "cliente@localito.com", pass: "1234", role: "comprador", name: "Cliente" },
    ];

    const found = users.find(u => u.email === email && u.pass === password);

    if (found) {
      localStorage.setItem("session", JSON.stringify(found));
      sessionStorage.removeItem("welcome_shown");
      window.location.href = found.role === "admin" ? "admin.html" : "tienda.html";
    } else {
      if (error) {
        error.textContent = "❌ Usuario o contraseña incorrectos.";
        error.classList.remove("is-hidden");
        setTimeout(() => error.classList.add("is-hidden"), 4000);
      }
    }
  });
}

// ==================== PANEL ADMIN ====================
function setupAdminPanel() {
  const adminSection = document.getElementById("admin");
  if (!adminSection) return;

  const session = getSession();
  if (!session || session.role !== "admin") {
    alert("⚠️ Acceso restringido. Solo el administrador puede entrar aquí.");
    window.location.href = "login.html";
    return;
  }

  const contenedor = document.getElementById("adminProductos");
  if (!contenedor) return;

  const productos = getProductos();
  contenedor.innerHTML = "";

  productos.forEach(p => {
    const card = document.createElement("div");
    card.className = "producto admin-view";
    card.innerHTML = `
      <img src="${p.imagen}" alt="${p.nombre}" />
      <h3>${p.nombre}</h3>
      <p>${p.descripcion}</p>
      <p><strong>Precio:</strong> $${p.precio}</p>
    `;
    contenedor.appendChild(card);
  });
}

// ==================== MENSAJE DE BIENVENIDA (tienda) ====================
function setupWelcomeCard() {
  const card = document.getElementById("welcomeCard");
  if (!card) return;

  const session = getSession();
  const mostrado = sessionStorage.getItem("welcome_shown");
  if (session && !mostrado) {
    card.textContent = `Bienvenido, ${session.name} (${session.role === "admin" ? "Administrador" : "Comprador"})`;
    card.classList.remove("is-hidden");
    card.classList.add("show");

    setTimeout(() => {
      card.classList.remove("show");
      card.classList.add("fade-out");
      setTimeout(() => card.classList.add("is-hidden"), 500);
    }, 4000);

    sessionStorage.setItem("welcome_shown", "true");
  }
}

// ==================== CALIFICAR LA PÁGINA (footer) ====================
function setupRatingForm() {
  const form = document.getElementById("ratingForm");
  if (!form) return;

  const select = document.getElementById("rating");
  const comment = document.getElementById("ratingComment");
  const thanks = document.getElementById("ratingThanks");
  const averageText = document.getElementById("ratingAverage");

  function actualizarPromedio() {
    const data = JSON.parse(localStorage.getItem("siteRatings") || "[]");
    if (!data.length || !averageText) return;

    const promedio = data.reduce((sum, r) => sum + r.valor, 0) / data.length;
    averageText.textContent = `Promedio actual: ${promedio.toFixed(1)} / 5 (${data.length} valoraciones)`;
  }

  actualizarPromedio();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const valor = parseInt(select.value, 10);
    const texto = (comment.value || "").trim();

    if (!valor) return;

    const data = JSON.parse(localStorage.getItem("siteRatings") || "[]");
    data.push({ valor, comentario: texto, fecha: new Date().toISOString() });
    localStorage.setItem("siteRatings", JSON.stringify(data));

    if (thanks) {
      thanks.classList.remove("is-hidden");
      setTimeout(() => thanks.classList.add("is-hidden"), 4000);
    }

    form.reset();
    actualizarPromedio();
  });
}

// ==================== INIT GLOBAL ====================
document.addEventListener("DOMContentLoaded", () => {
  renderHeaderAuth();
  setupTienda();
  setupChat();
  setupFaqSearch();
  setupContactoForm();
  setupLoginForm();
  setupAdminPanel();
  setupWelcomeCard();
  setupRatingForm();
  actualizarIndicadorCarrito();
});
