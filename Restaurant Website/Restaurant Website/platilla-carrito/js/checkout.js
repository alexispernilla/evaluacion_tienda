
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("form-checkout");
  if (!form) return;

  form.addEventListener("submit", crearPedido);
});

async function crearPedido(e) {

  e.preventDefault();

  const carrito = JSON.parse(localStorage.getItem("carrito")) || [];

  if (carrito.length === 0) {
    alert("El carrito está vacío");
    return;
  }

  let total = 0;

  carrito.forEach(p => {
    total += p.precio * p.cantidad;
  });

  const pedido = {
    id_cliente: 1,
    total: total,
    estado: "pendiente"
  };

  try {

    await fetch("http://localhost:3000/api/pedidos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(pedido)
    });

    localStorage.removeItem("carrito");

    window.location.href = "thankyou.html";

  } catch (error) {
    console.error(error);
    alert("Error creando pedido");
  }
}
