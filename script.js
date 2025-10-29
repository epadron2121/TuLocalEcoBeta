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
  const nav = document.getElementById("main-nav");
  if (!nav) return;

  const loginLink = document.getElementById("nav-login");
  if (session) {
    loginLink.textContent = `Cerrar sesión (${session.name})`;
    loginLink.href = "#";
    loginLink.addEventListener("click", (e) => {
      e.preventDefault();
      cerrarSesion();
    });
  } else {
    loginLink.textContent = "Iniciar sesión";
    loginLink.href = "login.html";
  }
}

// ==================== PRODUCTOS ====================
function getProductos() {
  return [
    { id: 1, nombre: "Bolsa ecológica", descripcion: "Reutilizable y biodegradable.", precio: 50, imagen: "img/producto1.jpg" },
    { id: 2, nombre: "Cepillo de bambú", descripcion: "Ideal para un cuidado sostenible.", precio: 35, imagen: "img/producto2.jpg" },
    { id: 3, nombre: "Botella de acero", descripcion: "Mantén tus bebidas frías o calientes.", precio: 120, imagen: "img/producto3.jpg" },
    { id: 4, nombre: "Popote metálico", descripcion: "Con estuche lavable incluido.", precio: 25, imagen: "img/producto4.jpg" },
    { id: 5, nombre: "Shampoo sólido", descripcion: "Ecológico y libre de sulfatos.", precio: 85, imagen: "img/producto5.jpg" },
    { id: 6, nombre: "Jabón artesanal", descripcion: "Hecho con ingredientes naturales.", precio: 40, imagen: "img/producto6.jpg" },
    { id: 7, nombre: "Cera ecológica", descripcion: "Para envolver alimentos sin plástico.", precio: 70, imagen: "img/producto7.jpg" },
    { id: 8, nombre: "Taza de bambú", descripcion: "Perfecta para café o té.", precio: 90, imagen: "img/producto8.jpg" }
  ];
}

// ==================== TIENDA ====================
document.addEventListener("DOMContentLoaded", () => {
  renderHeaderAuth();

  const contenedorProductos = document.getElementById("productos");
  const carritoDiv = document.getElementById("carrito");
  const totalP = document.getElementById("total");
  const btnFinalizar = document.getElementById("finalizar");

  if (contenedorProductos) renderProductos();
  if (btnFinalizar) btnFinalizar.addEventListener("click", finalizarCompra);

  function renderProductos() {
    const productos = getProductos();
    const carrito = obtenerCarrito();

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

    contenedorProductos.addEventListener("click", (e) => {
      if (e.target.tagName === "BUTTON") {
        const id = parseInt(e.target.getAttribute("data-id"));
        agregarAlCarrito(id);
        renderCarrito();
      }
    });

    renderCarrito();
  }

  function obtenerCarrito() {
    return JSON.parse(localStorage.getItem("carrito")) || [];
  }

  function guardarCarrito(carrito) {
    localStorage.setItem("carrito", JSON.stringify(carrito));
  }

  function agregarAlCarrito(id) {
    const carrito = obtenerCarrito();
    const productos = getProductos();
    const prod = productos.find((p) => p.id === id);

    const existente = carrito.find((item) => item.id === id);
    if (existente) {
      existente.cantidad++;
    } else {
      carrito.push({ ...prod, cantidad: 1 });
    }
    guardarCarrito(carrito);
  }

  function renderCarrito() {
    if (!carritoDiv) return;
    const carrito = obtenerCarrito();
    carritoDiv.innerHTML = "";
    let total = 0;

    carrito.forEach((item) => {
      total += item.precio * item.cantidad;
      const div = document.createElement("div");
      div.className = "item-carrito";
      div.innerHTML = `
        ${item.nombre} (x${item.cantidad}) - $${item.precio * item.cantidad}
        <button class="eliminar" data-id="${item.id}">❌</button>
      `;
      carritoDiv.appendChild(div);
    });

    totalP.textContent = carrito.length ? `Total: $${total}` : "Tu carrito está vacío.";
    guardarCarrito(carrito);
  }

  if (carritoDiv) {
    carritoDiv.addEventListener("click", (e) => {
      if (e.target.classList.contains("eliminar")) {
        const id = parseInt(e.target.getAttribute("data-id"));
        let carrito = obtenerCarrito().filter((p) => p.id !== id);
        guardarCarrito(carrito);
        renderCarrito();
      }
    });
  }

  function finalizarCompra() {
    const carrito = obtenerCarrito();
    if (!carrito.length) {
      alert("Tu carrito está vacío.");
      return;
    }
    alert("✅ ¡Gracias por tu compra! Tu pedido ha sido procesado correctamente.");
    localStorage.removeItem("carrito");
    renderCarrito();
  }
});

// ==================== CHAT ====================
document.addEventListener("DOMContentLoaded", () => {
  const btnChat = document.getElementById("chatBtn");
  const chatBox = document.getElementById("chatBox");
  const chatClose = document.getElementById("chatClose");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const chatMessages = document.getElementById("chatMessages");

  if (!btnChat || !chatBox) return;

  btnChat.addEventListener("click", () => chatBox.classList.toggle("is-hidden"));
  chatClose.addEventListener("click", () => chatBox.classList.add("is-hidden"));

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = chatInput.value.trim();
    if (!msg) return;
    agregarMensaje(msg, "me");
    chatInput.value = "";

    setTimeout(() => {
      agregarMensaje("Gracias por tu mensaje 😊 pronto te responderemos.", "bot");
    }, 800);
  });

  function agregarMensaje(texto, tipo) {
    const div = document.createElement("div");
    div.className = `chat-msg ${tipo}`;
    div.textContent = texto;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
});
