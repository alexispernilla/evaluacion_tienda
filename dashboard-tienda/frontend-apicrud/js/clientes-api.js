document.addEventListener("DOMContentLoaded", cargarClientes);

function cargarClientes() {

fetch("http://localhost:3000/api/clientes")
.then(res => res.json())
.then(clientes => {

const tbody = document.querySelector("tbody");

if(!tbody) return;

tbody.innerHTML = "";

clientes.forEach(c => {

tbody.innerHTML += `
<tr>
<td>${c.id_cliente}</td>
<td>${c.nombre}</td>
<td>${c.apellido}</td>
<td>${c.email}</td>
<td>${c.celular}</td>
<td>${c.direccion}</td>
<td>
<button class="btn btn-warning btn-sm">Editar</button>
<button class="btn btn-danger btn-sm">Eliminar</button>
</td>
</tr>
`;

});

})
.catch(err => console.error("Error cargando clientes:", err));

}