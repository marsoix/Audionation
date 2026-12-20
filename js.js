// 1. Tu "Lista VIP". 
// Es mucho mejor usar los IDs de Deezer para evitar errores de nombres duplicados.
// (Puedes sacar el ID de cualquier artista mirando la URL de su perfil en deezer.com)
const ARTISTAS_VIP = {
  "jazz": [21822], // ID de Frank Mills en Deezer (ejemplo)
  "techno": [13],  // ID de Jeff Mills (ejemplo)
  "rock": [12]     // ID de otro artista
};

async function buscarArtistasCurados(terminoBusqueda) {
  // 2. Búsqueda normal a la API de Deezer
  const respuestaApi = await fetch(`https://api.deezer.com/search/artist?q=${terminoBusqueda}`);
  const datosApi = await respuestaApi.json();
  
  let resultadosFinales = datosApi.data;

  // 3. Revisar si hay artistas VIP para este término
  const vipsParaEsteTermino = ARTISTAS_VIP[terminoBusqueda.toLowerCase()] || [];

  if (vipsParaEsteTermino.length > 0) {
    // 4. Obtener los datos de los artistas VIP (por si no salían en la búsqueda general)
    const promesasVips = vipsParaEsteTermino.map(id => 
      fetch(`https://api.deezer.com/artist/${id}`).then(res => res.json())
    );
    
    const artistasVip = await Promise.all(promesasVips);

    // 5. Filtrar la API original para quitar a los VIPs y evitar duplicados
    const idsVip = new Set(artistasVip.map(v => v.id));
    const resultadosRestantes = resultadosFinales.filter(artista => !idsVip.has(artista.id));

    // 6. Fusionar: VIPs al principio + el resto de resultados de la API
    resultadosFinales = [...artistasVip, ...resultadosRestantes];
  }

  // 7. Limitar a los top 10 (o los que quieras mostrar)
  return resultadosFinales.slice(0, 10);
}

// --- Cómo usarlo ---
// const resultados = await buscarArtistasCurados("jazz");
// console.log(resultados); 
// Frank Mills aparecerá en la posición 0, seguido de los mejores resultados reales de Deezer para "jazz".