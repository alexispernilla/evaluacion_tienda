document.addEventListener("DOMContentLoaded", cargarPedidos);

async function cargarPedidos() {
  try {
    const [resPedidos, resClientes] = await Promise.all([
      fetch("http://localhost:3000/api/pedidos"),
      fetch("http://localhost:3000/api/clientes")
    ]);

    const pedidos = await resPedidos.json();
    const clientes = await resClientes.json();

    const mapaClientes = {};
    clientes.forEach(c => {
      mapaClientes[c.id_cliente] = {
        nombre: `${c.nombre} ${c.apellido}`,
        email: c.email
      };
    });

    const tbody = document.querySelector("tbody");
    if (!tbody) return;

    tbody.innerHTML = "";

    pedidos.forEach(p => {
      const idPedido = p.id_pedido ?? p.id ?? "";
      const idCliente = p.id_cliente ?? p.cliente_id ?? "";
      const total = p.total ?? 0;
      const estado = p.estado ?? "pendiente";
      const fechaRaw = p.created_at ?? p.fecha ?? p.fecha_pedido ?? null;

      const cliente = mapaClientes[idCliente]?.nombre || `Cliente #${idCliente}`;
      const email = mapaClientes[idCliente]?.email || "";

      let fecha = "";
      if (fechaRaw) {
        const f = new Date(fechaRaw);
        fecha = isNaN(f.getTime()) ? String(fechaRaw) : f.toLocaleDateString("es-CO");
      }

      tbody.innerHTML += `
        <tr>
          <td>${idPedido}</td>
          <td>${cliente}</td>
          <td>${email}</td>
          <td>${fecha}</td>
          <td>$${Number(total).toLocaleString("es-CO")}</td>
          <td>${estado}</td>
          <td>
            <button 
              type="button"
              class="btn btn-info btn-sm btn-ver-pedido"
              data-id="${idPedido}"
              data-cliente="${cliente}"
              data-email="${email}"
              data-fecha="${fecha}"
              data-total="${total}"
              data-estado="${estado}">
              Ver
            </button>
            <button 
              type="button"
              class="btn btn-danger btn-sm btn-eliminar-pedido"
              data-id="${idPedido}">
              Eliminar
            </button>
          </td>
        </tr>
      `;
    });

    conectarBotonesPedidos();
  } catch (error) {
    console.error("Error cargando pedidos:", error);
  }
}

function conectarBotonesPedidos() {
  document.querySelectorAll(".btn-ver-pedido").forEach(btn => {
    btn.addEventListener("click", function () {
      const mensaje = `
ID Pedido: ${this.dataset.id}
Cliente: ${this.dataset.cliente}
Email: ${this.dataset.email}
Fecha: ${this.dataset.fecha}
Total: $${Number(this.dataset.total).toLocaleString("es-CO")}
Estado: ${this.dataset.estado}
      `;
      alert(mensaje);
    });
  });

  document.querySelectorAll(".btn-eliminar-pedido").forEach(btn => {
    btn.addEventListener("click", async function () {
      const id = this.dataset.id;

      const confirmar = confirm(`¿Deseas eliminar el pedido ${id}?`);
      if (!confirmar) return;

      try {
        const res = await fetch(`http://localhost:3000/api/pedidos/${id}`, {
          method: "DELETE"
        });

        if (!res.ok) {
          throw new Error("No se pudo eliminar el pedido");
        }

        alert("Pedido eliminado correctamente");
        cargarPedidos();
      } catch (error) {
        console.error("Error eliminando pedido:", error);
        alert("Error al eliminar el pedido");
      }
    });
  });
}