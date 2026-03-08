document.addEventListener("DOMContentLoaded", () => {
  const tbody = document.querySelector("tbody");
  const searchInput = document.querySelector('input[type="search"]');

  if (!tbody) return;

  let productosCache = [];

  async function cargarProductos() {
    try {
      const response = await fetch(`${API_BASE_URL}/productos`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      productosCache = await response.json();
      renderizarTabla(productosCache);
    } catch (error) {
      console.error("Error cargando productos:", error);
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center text-danger py-4">
            No fue posible cargar los productos. Verifica que el backend esté activo en ${API_BASE_URL}.
          </td>
        </tr>`;
    }
  }

  function renderizarTabla(productos) {
    if (!productos.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-4">No hay productos registrados.</td>
        </tr>`;
      return;
    }

    tbody.innerHTML = productos.map(producto => `
      <tr>
        <td>${producto.id}</td>
        <td>${escapeHtml(producto.nombre)}</td>
        <td>${escapeHtml(producto.descripcion || "")}</td>
        <td>$${formatearNumero(producto.precio)}</td>
        <td>${producto.stock}</td>
        <td>
          ${producto.imagen ? `<img src="${producto.imagen}" alt="${escapeHtml(producto.nombre)}" style="width:60px;height:60px;object-fit:cover;border-radius:8px;">` : 'Sin imagen'}
        </td>
        <td>
          <button class="btn btn-warning btn-sm mr-2 btn-editar" data-id="${producto.id}">Editar</button>
          <button class="btn btn-danger btn-sm btn-eliminar" data-id="${producto.id}">Eliminar</button>
        </td>
      </tr>`).join("");
  }

  function formatearNumero(valor) {
    return Number(valor || 0).toLocaleString("es-CO");
  }

  function escapeHtml(texto) {
    return String(texto)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const filtro = e.target.value.trim().toLowerCase();
      const filtrados = productosCache.filter(p =>
        p.nombre.toLowerCase().includes(filtro) ||
        (p.descripcion || "").toLowerCase().includes(filtro)
      );
      renderizarTabla(filtrados);
    });
  }

  tbody.addEventListener("click", async (e) => {
    const btnEliminar = e.target.closest(".btn-eliminar");
    const btnEditar = e.target.closest(".btn-editar");

    if (btnEliminar) {
      const id = btnEliminar.dataset.id;
      const confirmar = confirm(`¿Seguro que deseas eliminar el producto #${id}?`);
      if (!confirmar) return;

      try {
        const response = await fetch(`${API_BASE_URL}/productos/${id}`, { method: "DELETE" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "No se pudo eliminar");
        alert(data.message || "Producto eliminado con éxito");
        await cargarProductos();
      } catch (error) {
        console.error(error);
        alert(error.message || "Error eliminando producto");
      }
    }

    if (btnEditar) {
      const id = btnEditar.dataset.id;
      const producto = productosCache.find(p => String(p.id) === String(id));
      if (!producto) return;

      const nombre = prompt("Nombre del producto:", producto.nombre);
      if (nombre === null || !nombre.trim()) return;

      const descripcion = prompt("Descripción:", producto.descripcion || "") ?? "";
      const precio = prompt("Precio:", producto.precio);
      if (precio === null || precio === "" || Number(precio) < 0) return alert("Precio inválido");

      const stock = prompt("Stock:", producto.stock);
      if (stock === null || stock === "" || Number(stock) < 0) return alert("Stock inválido");

      const imagen = prompt("URL de imagen:", producto.imagen || "") ?? "";

      try {
        const response = await fetch(`${API_BASE_URL}/productos/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            precio: Number(precio),
            stock: Number(stock),
            imagen: imagen.trim()
          })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "No se pudo actualizar");
        alert(data.message || "Producto actualizado con éxito");
        await cargarProductos();
      } catch (error) {
        console.error(error);
        alert(error.message || "Error actualizando producto");
      }
    }
  });

  cargarProductos();
});
