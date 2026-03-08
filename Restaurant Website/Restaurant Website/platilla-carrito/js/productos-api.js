document.addEventListener("DOMContentLoaded", cargarProductos);

async function cargarProductos() {
  try {
    const res = await fetch("http://localhost:3000/api/productos");
    const productos = await res.json();

    const contenedor = document.querySelector("#productos");
    if (!contenedor) return;

    contenedor.innerHTML = "";

    productos.forEach(p => {
      const idProducto = p.id_producto ?? p.id ?? "";
      const nombre = p.nombre ?? "Producto";
      const descripcion = p.descripcion ?? "";
      const precio = Number(p.precio ?? 0);
      const imagen = p.imagen ?? "";

      const html = `
      <div class="col-md-4 py-3 py-md-0">
        <div class="card h-100 text-center producto-api-card">
          <img src="${imagen}" class="card-img-top" alt="${nombre}" style="height: 220px; object-fit: cover;">
          <div class="card-body">
            <h3>${nombre}</h3>
            <p>${descripcion}</p>
            <h5>
              $${precio.toLocaleString("es-CO")}
              <span class="btn-product"
                    data-id="${idProducto}"
                    data-price="${precio}"
                    data-name="${nombre}"
                    data-image="${imagen}"
                    style="cursor:pointer; margin-left:10px;">
                <i class="fa-solid fa-basket-shopping"></i>
              </span>
            </h5>
          </div>
        </div>
      </div>
      `;

      contenedor.innerHTML += html;
    });

    activarBotones();
    actualizarContador();
    renderMiniCarrito();
  } catch (error) {
    console.error("Error cargando productos", error);
  }
}

function activarBotones() {
  const botones = document.querySelectorAll(".btn-product");

  botones.forEach(btn => {
    btn.addEventListener("click", () => {
      const producto = {
        id: btn.dataset.id,
        nombre: btn.dataset.name,
        precio: Number(btn.dataset.price),
        imagen: btn.dataset.image,
        cantidad: 1
      };

      let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

      const existente = carrito.find(p => String(p.id) === String(producto.id));

      if (existente) {
        existente.cantidad += 1;
      } else {
        carrito.push(producto);
      }

      localStorage.setItem("carrito", JSON.stringify(carrito));

      actualizarContador();
      renderMiniCarrito();

      alert("Producto agregado al carrito");
    });
  });
}

function actualizarContador() {
  const carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  const totalItems = carrito.reduce((acc, item) => acc + Number(item.cantidad), 0);

  const contador = document.querySelector(".contar-pro");
  if (contador) {
    contador.textContent = totalItems;
  }
}

function renderMiniCarrito() {
  const carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  const tbody = document.querySelector(".list-cart tbody");

  if (!tbody) return;

  tbody.innerHTML = "";

  carrito.forEach((item, index) => {
    tbody.innerHTML += `
      <tr>
        <th scope="row">${index + 1}</th>
        <td><img src="${item.imagen}" width="50"></td>
        <td>${item.nombre}</td>
        <td>$${Number(item.precio).toLocaleString("es-CO")}</td>
      </tr>
    `;
  });
}