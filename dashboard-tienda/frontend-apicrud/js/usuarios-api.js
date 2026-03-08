document.addEventListener("DOMContentLoaded", cargarUsuarios);

function cargarUsuarios() {

fetch("http://localhost:3000/api/usuarios")
.then(res => res.json())
.then(usuarios => {

const tbody = document.querySelector("tbody");

if(!tbody) return;

tbody.innerHTML = "";

usuarios.forEach(u => {

tbody.innerHTML += `
<tr>
<td>${u.id}</td>
<td>${u.usuario}</td>
<td>${u.rol}</td>
<td>${u.created_at ? new Date(u.created_at).toLocaleDateString() : ''}</td>
<td>
<button class="btn btn-warning btn-sm">Editar</button>
<button class="btn btn-danger btn-sm">Eliminar</button>
</td>
</tr>
`;

});

})
.catch(err => console.error("Error cargando usuarios:", err));

}