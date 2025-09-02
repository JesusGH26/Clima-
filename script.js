async function buscarClima() {
  const ciudad = document.getElementById("ciudadInput").value.trim();
  if (!ciudad) {
    mostrarError("Por favor, escribe el nombre de una ciudad.");
    return;
  }

  const apiKey = "643d6d06ff82cfcb949187f9d2d8fc33"; 
  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${ciudad}&units=metric&lang=es&appid=${apiKey}`;

  try {
    const respuesta = await fetch(url);
    const datos = await respuesta.json();

    if (respuesta.ok) {
      const ciudadNombre = datos.city.name;
      const pronosticos = filtrarPronosticoPorDia(datos.list);
      mostrarClima(ciudadNombre, pronosticos);
    } else {
      mostrarError(`No se encontró la ciudad: "${ciudad}"`);
    }
  } catch (error) {
    mostrarError("Error al conectar con el servicio del clima.");
  }
}

function filtrarPronosticoPorDia(lista) {
  const dias = {};
  const resultado = [];

  for (const item of lista) {
    const fecha = item.dt_txt.split(" ")[0];
    const hora = item.dt_txt.split(" ")[1];

    if (!dias[fecha] && hora === "12:00:00") {
      dias[fecha] = true;
      resultado.push({
        fecha,
        temperatura: item.main.temp,
        descripcion: item.weather[0].description,
        icono: item.weather[0].icon
      });
    }

    if (resultado.length === 4) break;
  }

  return resultado;
}

function mostrarClima(ciudad, pronosticos) {
  const contenedor = document.getElementById("resultado");
  let html = `<h2 class="mb-4">${ciudad}</h2><div class="row justify-content-center">`;

  pronosticos.forEach(p => {
    const fecha = new Date(p.fecha).toLocaleDateString("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "short"
    });

    html += `
      <div class="col-md-3 mb-3">
        <div class="card shadow-sm">
          <div class="card-body">
            <h5 class="card-title">${fecha}</h5>
            <img src="https://openweathermap.org/img/wn/${p.icono}@2x.png" alt="Icono del clima">
            <p class="card-text fs-5">${p.temperatura}°C</p>
            <p class="text-muted">${p.descripcion}</p>
          </div>
        </div>
      </div>
    `;
  });

  html += `</div>`;
  contenedor.innerHTML = html;
}

function mostrarError(mensaje) {
  const contenedor = document.getElementById("resultado");
  contenedor.innerHTML = `<div class="alert alert-danger">${mensaje}</div>`;
}