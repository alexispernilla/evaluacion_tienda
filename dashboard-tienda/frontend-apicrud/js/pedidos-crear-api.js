document.addEventListener("DOMContentLoaded", () => {
  iniciarCrearPedido();
});

let productosDisponibles = [];
let itemsPedido = [];

function iniciarCrearPedido() {
  cargarClientes();
  cargarProductos();
  conectarFormulario();
  conectarExtras();
}

function cargarClientes() {
  fetch("http://localhost:3000/api/clientes")
    .then(res => res.json())
    .then(clientes => {
      const select = document.getElementById("id_cliente");
      if (!select) return;

      select.innerHTML = `<option value="">Seleccionar Cliente</option>`;

      clientes.forEach(c => {
        select.innerHTML += `
          <option value="${c.id_cliente}">
            ${c.nombre} ${c.apellido} - ${c.email}
          </option>
        `;
      });
    })
    .catch(err => {
      console.error("Error cargando clientes:", err);
    });
}

function cargarProductos() {
  fetch("http://localhost:3000/api/productos")
    .then(res => res.json())
    .then(productos => {
      productosDisponibles = productos;
      pintarProductos();
    })
    .catch(err => {
      console.error("Error cargando productos:", err);
    });
}

function pintarProductos() {
  const tbody = document.querySelector("#tabla-carrito tbody");
  if (!tbody) return;

  tbody.innerHTML = "";

  productosDisponibles.forEach(p => {
    tbody.innerHTML += `
      <tr>
        <td>${p.nombre}</td>
        <td>$${formatear(p.precio)}</td>
        <td>
          <input 
            type="number" 
            min="0" 
            value="0" 
            class="form-control cantidad-input" 
            data-id="${p.id}"
            style="width:100px;"
          >
        </td>
        <td id="subtotal-${p.id}">$0</td>
        <td>
          <button type="button" class="btn btn-primary btn-sm btn-agregar" data-id="${p.id}">
            Agregar
          </button>
        </td>
      </tr>
    `;
  });

  document.querySelectorAll(".btn-agregar").forEach(btn => {
    btn.addEventListener("click", manejarAgregarProducto);
  });
}

function manejarAgregarProducto(e) {
  const id = Number(e.target.dataset.id);
  const input = document.querySelector(`.cantidad-input[data-id="${id}"]`);
  const cantidad = Number(input.value);

  if (!cantidad || cantidad <= 0) {
    alert("Ingresa una cantidad válida");
    return;
  }

  const producto = productosDisponibles.find(p => Number(p.id) === id);
  if (!producto) return;

  const itemExistente = itemsPedido.find(i => Number(i.id_producto) === id);

  if (itemExistente) {
    itemExistente.cantidad += cantidad;
  } else {
    itemsPedido.push({
      id_producto: id,
      nombre: producto.nombre,
      precio: Number(producto.precio),
      cantidad: cantidad
    });
  }

  actualizarSubtotalesEnTabla();
  actualizarTotalGeneral();
  input.value = 0;

  console.log("Items del pedido:", itemsPedido);
}

function actualizarSubtotalesEnTabla() {
  productosDisponibles.forEach(p => {
    const celdaSubtotal = document.getElementById(`subtotal-${p.id}`);
    if (!celdaSubtotal) return;

    const item = itemsPedido.find(i => Number(i.id_producto) === Number(p.id));
    const subtotal = item ? item.precio * item.cantidad : 0;

    celdaSubtotal.textContent = `$${formatear(subtotal)}`;
  });
}

function conectarExtras() {
  const descuento = document.getElementById("descuento");
  const aumento = document.getElementById("aumento");

  if (descuento) {
    descuento.addEventListener("input", actualizarTotalGeneral);
  }

  if (aumento) {
    aumento.addEventListener("input", actualizarTotalGeneral);
  }
}

function actualizarTotalGeneral() {
  let subtotal = 0;

  itemsPedido.forEach(item => {
    subtotal += Number(item.precio) * Number(item.cantidad);
  });

  const descuento = Number(document.getElementById("descuento")?.value || 0);
  const aumento = Number(document.getElementById("aumento")?.value || 0);

  let total = subtotal - descuento + aumento;
  if (total < 0) total = 0;

  const totalSpan = document.getElementById("total-pedido");
  if (totalSpan) {
    totalSpan.textContent = `$${formatear(total)}`;
  }
}

function conectarFormulario() {
  const form = document.getElementById("formulario-pedido");
  if (!form) return;

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const id_cliente = document.getElementById("id_cliente").value;
    const metodo_pago = document.getElementById("metodo_pago").value;
    const descuento = Number(document.getElementById("descuento")?.value || 0);
    const aumento = Number(document.getElementById("aumento")?.value || 0);

    if (!id_cliente) {
      alert("Debes seleccionar un cliente");
      return;
    }

    if (!metodo_pago || metodo_pago === "Seleccionar Método de Pago") {
      alert("Debes seleccionar un método de pago");
      return;
    }

    if (itemsPedido.length === 0) {
      alert("Debes agregar al menos un producto");
      return;
    }

    let subtotal = 0;
    itemsPedido.forEach(item => {
      subtotal += Number(item.precio) * Number(item.cantidad);
    });

    let total = subtotal - descuento + aumento;
    if (total < 0) total = 0;

    const payload = {
  id_cliente: Number(id_cliente),
  metodo_pago: metodo_pago,
  estado: "pendiente",
  total: total,
  productos: itemsPedido.map(item => ({
    id_producto: Number(item.id_producto),
    cantidad: Number(item.cantidad),
    precio: Number(item.precio)
  }))
};

    console.log("Payload a enviar:", payload);

    try {
      const respuesta = await fetch("http://localhost:3000/api/pedidos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const texto = await respuesta.text();
      console.log("Respuesta backend:", texto);

      if (!respuesta.ok) {
        throw new Error(texto || "No se pudo crear el pedido");
      }

      alert("Pedido creado correctamente");
      window.location.href = "listado-pedidos.html";
    } catch (error) {
      console.error("Error al crear pedido:", error);
      alert("Error al crear el pedido. Revisa la consola.");
    }
  });
}

function formatear(valor) {
  return Number(valor).toLocaleString("es-CO");
}