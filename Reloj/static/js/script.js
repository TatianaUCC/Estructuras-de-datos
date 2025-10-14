document.addEventListener("DOMContentLoaded", function () {
let formato24 = true; // <-- Cambia a true para iniciar en formato 24h
let alarmas = window.ALARMAS_INICIALES || [];
let timerSeconds = 900; // 15 minutos por defecto

function actualizarReloj() {
  const ahora = new Date()
  let horas = ahora.getHours()
  const minutos = ahora.getMinutes().toString().padStart(2, "0")
  const segundos = ahora.getSeconds().toString().padStart(2, "0")
  let sufijo = ""

  if (!formato24) {
    sufijo = horas >= 12 ? "PM" : "AM"
    horas = horas % 12 || 12
    document.getElementById("period").textContent = sufijo
    document.getElementById("period").style.display = "inline"
    horas = horas.toString().padStart(2, "0")
  } else {
    document.getElementById("period").style.display = "none"
    horas = ahora.getHours().toString().padStart(2, "0")
  }

  document.getElementById("clock").textContent = `${horas}:${minutos}:${segundos}`

  // Actualizar fecha
  const opcionesFecha = { weekday: "short", year: "numeric", month: "short", day: "numeric" }
  const fechaTexto = ahora.toLocaleDateString("es-ES", opcionesFecha).toUpperCase()
  document.getElementById("date").textContent = fechaTexto
}

document.getElementById("formatoSwitch").addEventListener("change", function () {
  formato24 = !this.checked // true si el switch está apagado (24h), false si está encendido (12h)
  actualizarReloj()
})

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    const tabName = this.dataset.tab

    // Remover active de todos los tabs
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"))
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"))

    // Activar el tab seleccionado
    this.classList.add("active")
    document.getElementById(`${tabName}-panel`).classList.add("active")
  })
})

document.querySelectorAll(".theme-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    const theme = this.dataset.theme
    document.body.className = `theme-${theme}`
  })
})

let timerRunning = false
let timerInterval
let timerInitial = 0

function updateTimerDisplay() {
  const hours = Math.floor(timerSeconds / 3600)
  const minutes = Math.floor((timerSeconds % 3600) / 60)
  const seconds = timerSeconds % 60
  const display = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
  document.querySelector(".timer-display").textContent = display
}

// Fijar el tiempo del temporizador
document.getElementById("timerSet").addEventListener("click", function () {
  const min = parseInt(document.getElementById("timerInput").value) || 1
  timerSeconds = min * 60
  timerInitial = timerSeconds
  updateTimerDisplay()
})

// Iniciar/Pausar
document.getElementById("timerStart").addEventListener("click", function () {
  if (!timerRunning) {
    timerRunning = true
    this.textContent = "PAUSAR"
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--
        updateTimerDisplay()
      } else {
        clearInterval(timerInterval)
        timerRunning = false
        document.getElementById("timerStart").textContent = "INICIAR"
        alert("¡Tiempo terminado!")
      }
    }, 1000)
  } else {
    timerRunning = false
    this.textContent = "INICIAR"
    clearInterval(timerInterval)
  }
})

// Reiniciar
document.getElementById("timerReset").addEventListener("click", () => {
  clearInterval(timerInterval)
  timerRunning = false
  timerSeconds = timerInitial
  document.getElementById("timerStart").textContent = "INICIAR"
  updateTimerDisplay()
})

// Inicializa el display en 00:00:00
timerSeconds = 0
timerInitial = 0
updateTimerDisplay()

// Variables para cronómetro
let stopwatchRunning = false;
let stopwatchInterval;
let stopwatchTime = 0;
let laps = [];

// Iniciar/Pausar cronómetro
document.getElementById("stopwatchStart").addEventListener("click", function () {
    if (!stopwatchRunning) {
        stopwatchRunning = true;
        this.textContent = "PAUSAR";
        stopwatchInterval = setInterval(() => {
            stopwatchTime++;
            updateStopwatchDisplay();
        }, 1000);
    } else {
        stopwatchRunning = false;
        this.textContent = "INICIAR";
        clearInterval(stopwatchInterval);
    }
});

// Vuelta
document.getElementById("stopwatchLap").addEventListener("click", function () {
    if (stopwatchRunning) {
        laps.push(stopwatchTime);
        renderLaps();
    }
});

// Reiniciar cronómetro
document.getElementById("stopwatchStop").addEventListener("click", () => {
    clearInterval(stopwatchInterval);
    stopwatchRunning = false;
    stopwatchTime = 0;
    laps = [];
    document.getElementById("stopwatchStart").textContent = "INICIAR";
    updateStopwatchDisplay();
    renderLaps();
});

// Mostrar tiempo en formato 00:00:00
function updateStopwatchDisplay() {
    const h = String(Math.floor(stopwatchTime / 3600)).padStart(2, '0');
    const m = String(Math.floor((stopwatchTime % 3600) / 60)).padStart(2, '0');
    const s = String(stopwatchTime % 60).padStart(2, '0');
    const displayElem = document.querySelector('.stopwatch-display');
    if (displayElem) {
        displayElem.textContent = `${h}:${m}:${s}`;
    }
}

// Mostrar vueltas
function renderLaps() {
    const lapsDiv = document.getElementById("lapsDisplay");
    lapsDiv.innerHTML = "";
    laps.forEach((lap, idx) => {
        const h = String(Math.floor(lap / 3600)).padStart(2, '0');
        const m = String(Math.floor((lap % 3600) / 60)).padStart(2, '0');
        const s = String(lap % 60).padStart(2, '0');
        const lapElem = document.createElement("div");
        lapElem.className = "lap-item";
        lapElem.textContent = `VUELTA ${idx + 1}: ${h}:${m}:${s}`;
        lapsDiv.appendChild(lapElem);
    });
}

// Inicializa el display del cronómetro y las vueltas
updateStopwatchDisplay();
renderLaps();

// Mostrar alarmas al cargar
function renderAlarmas() {
    const lista = document.getElementById("alarmasLista");
    lista.innerHTML = "";
    alarmas.forEach((alarma, idx) => {
        const div = document.createElement("div");
        div.className = "alarm-item";
        let horaTexto = alarma.hora;
        if (!formato24) {
            let [h, m] = alarma.hora.split(":");
            let sufijo = h >= 12 ? "PM" : "AM";
            let h12 = (h % 12) || 12;
            horaTexto = `${h12.toString().padStart(2, "0")}:${m} ${sufijo}`;
        }
        div.innerHTML = `
            <span>${horaTexto} - ${alarma.nombre}</span>
            <label class="switch">
                <input type="checkbox" class="alarm-toggle" ${alarma.activa ? "checked" : ""} data-idx="${idx}">
                <span class="slider"></span>
            </label>
            <button class="delete-alarm-btn" title="Eliminar alarma" style="background:none;border:none;cursor:pointer;padding:4px;margin-left:10px;display:flex;align-items:center;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e57373" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                </svg>
            </button>
        `;
        // Borrar alarma
        div.querySelector(".delete-alarm-btn").addEventListener("click", function () {
            fetch('/api/alarmas?idx=' + idx, { method: 'DELETE' })
                .then(() => {
                    alarmas.splice(idx, 1);
                    renderAlarmas();
                });
        });
        // Activar/desactivar alarma
        div.querySelector(".alarm-toggle").addEventListener("change", function () {
            alarmas[idx].activa = this.checked;
            fetch('/api/alarmas', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(alarmas[idx])
            });
        });
        lista.appendChild(div);
    });
}

// Nueva alarma: mostrar formulario
document.getElementById("nuevaAlarmaBtn").addEventListener("click", function () {
    document.getElementById("formNuevaAlarma").style.display = "block";
    this.style.display = "none";
});

// Cancelar nueva alarma
document.getElementById("cancelarAlarmaBtn").addEventListener("click", function () {
    document.getElementById("formNuevaAlarma").reset();
    document.getElementById("formNuevaAlarma").style.display = "none";
    document.getElementById("nuevaAlarmaBtn").style.display = "inline-block";
});

// Guardar nueva alarma
document.getElementById("formNuevaAlarma").addEventListener("submit", function (e) {
    e.preventDefault();
    const hora = document.getElementById("horaAlarma").value;
    const nombre = document.getElementById("nombreAlarma").value || "Sin nombre";
    if (!hora) return;
    const nueva = { hora: hora, nombre: nombre, activa: true };
    fetch('/api/alarmas', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(nueva)
    }).then(() => {
        alarmas.push(nueva);
        renderAlarmas();
        document.getElementById("formNuevaAlarma").reset();
        document.getElementById("formNuevaAlarma").style.display = "none";
        document.getElementById("nuevaAlarmaBtn").style.display = "inline-block";
    });
});

// Verificar alarmas cada minuto
setInterval(() => {
    const ahora = new Date();
    const horaActual = ahora.getHours().toString().padStart(2, "0") + ":" + ahora.getMinutes().toString().padStart(2, "0");
    alarmas.forEach((alarma, idx) => {
        if (alarma.activa && alarma.hora === horaActual) {
            alarma.activa = false; // Desactiva para que no suene varias veces
            renderAlarmas();
            mostrarAlarmaModal(alarma.nombre, alarma.hora);
        }
    });
}, 1000);

// Renderiza alarmas al cargar
renderAlarmas();

function sonarAlarma(nombre) {
    let sonido = document.getElementById("alarmaSonido");
    let btn = document.getElementById("detenerAlarmaBtn");
    sonido.currentTime = 0;
    sonido.loop = true;
    sonido.play();
    btn.style.display = "block";
    btn.onclick = function() {
        sonido.pause();
        sonido.currentTime = 0;
        btn.style.display = "none";
    };
    alert("⏰ Alarma: " + nombre);
    // Si el usuario cierra el alert antes de detener, el sonido seguirá hasta que presione el botón
}

function mostrarAlarmaModal(nombre, hora) {
    const modal = document.getElementById("alarmaModal");
    document.getElementById("alarmaModalNombre").textContent = nombre;
    document.getElementById("alarmaModalHora").textContent = hora;
    modal.style.display = "flex";
    let sonido = document.getElementById("alarmaSonido");
    sonido.currentTime = 0;
    sonido.loop = true;
    sonido.play();

    document.getElementById("detenerAlarmaBtn").onclick = function() {
        sonido.pause();
        sonido.currentTime = 0;
        modal.style.display = "none";
    };
}

function parseTimeToSeconds(str) {
    // Permite formatos como "ss", "mm:ss", "hh:mm:ss"
    const parts = str.split(':').map(Number).reverse();
    let seconds = 0;
    if (parts.length > 0) seconds += parts[0];
    if (parts.length > 1) seconds += parts[1] * 60;
    if (parts.length > 2) seconds += parts[2] * 3600;
    return seconds;
}

// Al hacer click en FIJAR
document.getElementById('timerSet').onclick = function() {
    const input = document.getElementById('timerInput').value.trim();
    const totalSeconds = parseTimeToSeconds(input);
    if (isNaN(totalSeconds) || totalSeconds <= 0) {
        alert('Por favor ingresa un tiempo válido en formato hh:mm:ss');
        return;
    }
    timerSeconds = totalSeconds;
    timerInitial = totalSeconds;
    updateTimerDisplay(timerSeconds);
};

actualizarReloj();
setInterval(actualizarReloj, 1000); // Actualiza cada segundo

const notesArea = document.getElementById("quickNotes");
const notesBtn = document.getElementById("quickNotesBtn");
const notesTitle = document.getElementById("quickNotesTitle");
const savedNotesDiv = document.getElementById("savedNotes");

function renderSavedNotes() {
    const notes = JSON.parse(localStorage.getItem("savedNotes") || "[]");
    savedNotesDiv.innerHTML = "";
    notes.forEach((note, idx) => {
        const div = document.createElement("div");
        div.className = "saved-note";
        div.innerHTML = `
            <span class="saved-note-title">${note.title || "(Sin título)"}</span>
            ${note.text}
            <button class="delete-note-btn" title="Eliminar nota" style="background:none;border:none;cursor:pointer;padding:4px;margin-left:10px;float:right;">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e57373" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                </svg>
            </button>
        `;
        div.querySelector(".delete-note-btn").addEventListener("click", function () {
            notes.splice(idx, 1);
            localStorage.setItem("savedNotes", JSON.stringify(notes));
            renderSavedNotes();
        });
        savedNotesDiv.appendChild(div);
    });
}

if (notesArea && notesBtn && notesTitle && savedNotesDiv) {
    renderSavedNotes();
    notesBtn.onclick = function() {
        const title = notesTitle.value.trim();
        const text = notesArea.value.trim();
        if (!text) return;
        const notes = JSON.parse(localStorage.getItem("savedNotes") || "[]");
        notes.unshift({ title, text });
        localStorage.setItem("savedNotes", JSON.stringify(notes));
        notesBtn.textContent = "¡GUARDADO!";
        notesArea.value = "";
        notesTitle.value = "";
        renderSavedNotes();
        setTimeout(() => notesBtn.textContent = "GUARDAR NOTA", 1200);
    };
}
});
