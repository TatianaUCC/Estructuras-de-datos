document.addEventListener("DOMContentLoaded", () => {
  let canciones = [];
  let indiceActual = 0;
  let audio;

  const btnPlay = document.getElementById('btnPlay');
  const iconPlay = document.getElementById('iconPlay');
  const iconPause = document.getElementById('iconPause');
  let isPlaying = false;

  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const lista = document.getElementById("listaCanciones");
  const searchIcon = document.getElementById("search-icon");
  const searchBar = document.getElementById("searchBar");
  const inputBuscar = document.getElementById("inputBuscar");
  const songTitle = document.getElementById("songTitle");
  const artistName = document.getElementById("artistName");
  const albumArt = document.getElementById("albumArt");
  const currentTime = document.getElementById("currentTime");
  const totalTime = document.getElementById("totalTime");
  const progressBar = document.getElementById("progressBar");
  const progressFill = document.getElementById("progressFill");

  // Pedir canciones al backend
  fetch("/songs")
    .then(res => res.json())
    .then(data => {
      canciones = data;
      console.log(canciones); // Debug: verifica que llegan bien
      if (canciones.length > 0) {
        audio = new Audio(`/static/${canciones[0].file_path}`);
        actualizarInterfaz();
        renderizarLista();
        actualizarUpNext(); // <-- Agrega esta línea

        // Event listeners para el audio
        audio.addEventListener('loadedmetadata', onMetadata);
        audio.addEventListener('timeupdate', onTimeUpdate);
        audio.addEventListener('ended', onEnded);
      }
    });

  // Toggle de búsqueda con clase
  searchIcon.addEventListener("click", (e) => {
    e.preventDefault();
    searchBar.classList.toggle("open");
    if (searchBar.classList.contains("open")) {
      inputBuscar.focus();
    } else {
      inputBuscar.value = "";
      renderizarLista();
    }
  });

  // Filtrar canciones al escribir
  inputBuscar.addEventListener("input", () => {
    const filtro = inputBuscar.value.toLowerCase();
    const cancionesFiltradas = canciones.filter(c => 
      c.title.toLowerCase().includes(filtro) || 
      c.artist.toLowerCase().includes(filtro)
    );
    renderizarLista(cancionesFiltradas);
  });

  // Renderizar lista de canciones
  function renderizarLista(listaCanciones = canciones) {
    lista.innerHTML = "";
    listaCanciones.forEach((c) => {
      const li = document.createElement("li");
      li.textContent = `${c.title} - ${c.artist}`;
      const realIndex = canciones.findIndex(song => song.title === c.title && song.artist === c.artist);
      li.onclick = () => reproducirCancion(realIndex);
      if (realIndex === indiceActual) li.classList.add("reproduciendo");
      lista.appendChild(li);
    });
  }

  // Actualizar interfaz con información de la canción actual
  function actualizarInterfaz() {
    const cancion = canciones[indiceActual];
    songTitle.textContent = cancion.title;
    artistName.textContent = cancion.artist;
    // Cambia esto:
    // albumArt.src = `/placeholder.svg?height=280&width=280&query=${encodeURIComponent(cancion.title + ' album cover')}`;
    // Por esto:
    albumArt.src = "/static/images/AlbumArt.jpg";
  }

  // Actualizar duración total
  function actualizarDuracion() {
    totalTime.textContent = formatearTiempo(audio.duration);
  }

  // Actualizar progreso de reproducción
  function actualizarProgreso() {
    currentTime.textContent = formatearTiempo(audio.currentTime);
    const porcentaje = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = `${porcentaje}%`;
  }

  // Formatear tiempo en minutos:segundos
  function formatearTiempo(segundos) {
    if (isNaN(segundos)) return "0:00";
    const mins = Math.floor(segundos / 60);
    const secs = Math.floor(segundos % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // Click en barra de progreso para saltar
  progressBar.addEventListener("click", (e) => {
    const rect = progressBar.getBoundingClientRect();
    const porcentaje = (e.clientX - rect.left) / rect.width;
    audio.currentTime = porcentaje * audio.duration;
  });

  // Botón Play/Pause
  btnPlay.addEventListener('click', function() {
    isPlaying = !isPlaying;
    iconPlay.style.display = isPlaying ? 'none' : '';
    iconPause.style.display = isPlaying ? '' : 'none';
    if (isPlaying) {
      audio.play();
    } else {
      audio.pause();
    }
  });

  btnPrev.addEventListener('click', () => {
    cambiarCancion(-1);
  });
  btnNext.addEventListener('click', () => {
    cambiarCancion(1);
  });

  function cambiarCancion(direccion) {
    indiceActual = (indiceActual + direccion + canciones.length) % canciones.length;
    reproducirCancion(indiceActual);
  }

  // Handlers nombrados para audio
  function onEnded() {
    cambiarCancion(1);
  }
  function onMetadata() {
    actualizarDuracion();
  }
  function onTimeUpdate() {
    actualizarProgreso();
  }

  // Corrige los íconos al renderizar los botones
  btnPrev.innerHTML = `
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
      <rect x="5" y="5" width="2" height="14" fill="white"/>
      <polygon points="19,5 9,12 19,19" fill="white"/>
    </svg>
  `;
  btnNext.innerHTML = `
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
      <rect x="17" y="5" width="2" height="14" fill="white"/>
      <polygon points="5,5 15,12 5,19" fill="white"/>
    </svg>
  `;

  // Actualizar "A continuación" para que las canciones sean clickeables
  function actualizarUpNext() {
    const upNextList = document.getElementById('upNextList');
    upNextList.innerHTML = '';
    for (let i = 1; i <= 3; i++) {
      let nextIndex = (indiceActual + i) % canciones.length;
      if (canciones[nextIndex]) {
        const li = document.createElement('li');
        li.textContent = `${canciones[nextIndex].title} - ${canciones[nextIndex].artist}`;
        li.style.cursor = "pointer";
        li.onclick = () => reproducirCancion(nextIndex);
        upNextList.appendChild(li);
      }
    }
  }

  function reproducirCancion(index) {
    indiceActual = index;
    if (audio) {
      audio.pause();
      audio.removeEventListener('loadedmetadata', onMetadata);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    }

    audio = new Audio(`/static/${canciones[indiceActual].file_path}`);
    audio.addEventListener('loadedmetadata', onMetadata);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);

    audio.play();
    isPlaying = true;
    iconPlay.style.display = 'none';
    iconPause.style.display = '';

    actualizarInterfaz();
    renderizarLista();
    actualizarUpNext();
  }

  document.querySelectorAll('.playlist-item').forEach(item => {
    item.addEventListener('click', function() {
      const playlistId = this.getAttribute('data-id');
      // Llama a tu backend para obtener las canciones de esa playlist
      fetch(`/playlist/${playlistId}`)
        .then(res => res.json())
        .then(data => {
          // Renderiza las canciones de la playlist seleccionada
          renderizarLista(data.canciones);
        });
    });
  });

  document.querySelectorAll('.playlist-card').forEach(card => {
    card.addEventListener('click', function() {
      const playlistId = this.getAttribute('data-id');
      fetch(`/playlist/${playlistId}`)
        .then(res => res.json())
        .then(data => {
          // Aquí debes renderizar las canciones de la playlist seleccionada
          // Por ejemplo:
          renderizarLista(data.canciones);
          // Opcional: mostrar el nombre de la playlist, etc.
        });
    });
  });

  document.getElementById('btnCrearPlaylist').onclick = () => {
    document.getElementById('formCrearPlaylist').style.display = 'block';
  };
  document.getElementById('guardarPlaylist').onclick = () => {
    const nombre = document.getElementById('nombrePlaylist').value;
    fetch('/playlist', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({nombre})
    })
    .then(res => res.json())
    .then(data => {
      // Actualiza la lista de playlists
      // renderizarPlaylists(data.playlists);
      document.getElementById('formCrearPlaylist').style.display = 'none';
    });
  };

  document.querySelectorAll('.agregar-a-playlist').forEach(btn => {
    btn.onclick = function() {
      const cancionId = this.getAttribute('data-id');
      // Muestra un modal o lista de playlists para elegir
      // Supón que el usuario elige una playlist con id 'playlistId'
      fetch('/playlist/agregar', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({playlistId, cancionId})
      })
      .then(res => res.json())
      .then(data => {
        // Opcional: feedback al usuario
      });
    };
  });
});