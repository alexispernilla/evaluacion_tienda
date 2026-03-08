
document.addEventListener("DOMContentLoaded", cargarCarrito);

function cargarCarrito() {

  const carrito = JSON.parse(localStorage.getItem("carrito")) || [];
  const tabla = document.querySelector("#tabla-carrito tbody");

  if (!tabla) return;

  tabla.innerHTML = "";

  let total = 0;

  carrito.forEach((p, index) => {

    const subtotal = p.precio * p.cantidad;
    total += subtotal;

    tabla.innerHTML += `
    <tr>
      <td>${index + 1}</td>
      <td><img src="${p.imagen}" width="60"></td>
      <td>${p.nombre}</td>
      <td>$${Number(p.precio).toLocaleString()}</td>
      <td>${p.cantidad}</td>
      <td>$${Number(subtotal).toLocaleString()}</td>
    </tr>
    `;

  });

  const totalElemento = document.getElementById("total-carrito");
  if (totalElemento) {
    totalElemento.innerText = "$" + total.toLocaleString();
  }

}
