document.addEventListener("DOMContentLoaded", () => {
  const formulario = document.querySelector("form");
  const selectProducto = document.querySelector("#productos-select");
  const precioInput = document.querySelector("#precio-pro");
  const stockInput = document.querySelector("#form6Example6");
  const descripcionInput = document.querySelector("#form6Example7");
  const imagenInput = document.querySelector("#imagen-pro");
  const botonCrear = document.querySelector('button[type="button"]');

  if (!formulario || !selectProducto || !precioInput || !stockInput || !descripcionInput || !imagenInput || !botonCrear) {
    return;
  }

  botonCrear.addEventListener("click", async () => {
    const nombre = selectProducto.value;
    const precio = Number(precioInput.value);
    const stock = Number(stockInput.value);
    const descripcion = descripcionInput.value.trim();
    const imagen = imagenInput.getAttribute("src") || "";

    if (!nombre || nombre === "Seleccionar un producto") {
      return alert("Selecciona un producto");
    }
    if (!precio || precio < 0) {
      return alert("Ingresa un precio válido");
    }
    if (Number.isNaN(stock) || stock < 0) {
      return alert("Ingresa un stock válido");
    }

    try {
      const response = await fetch(`${API_BASE_URL}/productos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, descripcion, precio, stock, imagen })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "No se pudo crear el producto");

      alert(`Producto creado con éxito. ID: ${data.id}`);
      formulario.reset();
      imagenInput.src = "https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg";
      window.location.href = "listado-pro.html";
    } catch (error) {
      console.error(error);
      alert(error.message || "Error creando producto");
    }
  });
});
