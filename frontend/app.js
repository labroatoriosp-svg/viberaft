const API_URL = 'http://127.0.0.1:5000/api';

// Estado global de la aplicación web
let currentSongs = [];
let currentIndex = -1;
let isPlaying = false;

// Elementos del DOM
const audioElement = document.getElementById('audio-element');
const songsContainer = document.getElementById('songs-container');
const btnPlay = document.getElementById('btn-play');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const progressBar = document.getElementById('progress-bar');
const volumeBar = document.getElementById('volume-bar');
const timeCurrent = document.getElementById('time-current');
const timeTotal = document.getElementById('time-total');

const playerCover = document.getElementById('player-cover');
const playerTitle = document.getElementById('player-title');
const playerArtist = document.getElementById('player-artist');

// 1. OBTENER CANCIONES DE LA API
async function fetchSongs() {
    try {
        const response = await fetch(`${API_URL}/songs`);
        currentSongs = await response.json();
        renderSongs(currentSongs);
    } catch (error) {
        console.error('Error cargando canciones:', error);
        songsContainer.innerHTML = `<div class="loading" style="color: #ff3333;">No se pudo conectar a la API de VibeRaft. Verifica tu servidor Flask.</div>`;
    }
}

// 2. RENDERIZAR CANCIONES EN LA INTERFAZ
function renderSongs(songs) {
    if (songs.length === 0) {
        songsContainer.innerHTML = `<div class="loading">Tu biblioteca está vacía. Añade canciones en la Base de Datos.</div>`;
        return;
    }

    songsContainer.innerHTML = '';
    songs.forEach((song, index) => {
        const card = document.createElement('div');
        card.className = 'song-card';
        card.innerHTML = `
            <img src="${song.url_cover || 'https://via.placeholder.com/150'}" alt="${song.title}">
            <h3>${song.title}</h3>
            <p>${song.artist}</p>
        `;
        // Al hacer click en una tarjeta, se reproduce la canción
        card.addEventListener('click', () => loadAndPlaySong(index));
        songsContainer.appendChild(card);
    });
}

// 3. CARGAR Y REPRODUCIR UNA PISTA
function loadAndPlaySong(index) {
    if (index < 0 || index >= currentSongs.length) return;
    
    currentIndex = index;
    const song = currentSongs[currentIndex];
    
    audioElement.src = song.url_audio;
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    playerCover.src = song.url_cover || 'https://via.placeholder.com/150';
    
    playSong();
}

function playSong() {
    isPlaying = true;
    audioElement.play();
    btnPlay.textContent = '⏸️';
}

function togglePlay() {
    if (currentIndex === -1 && currentSongs.length > 0) {
        loadAndPlaySong(0);
        return;
    }
    if (currentIndex === -1) return;

    if (isPlaying) {
        isPlaying = false;
        audioElement.pause();
        btnPlay.textContent = '▶️';
    } else {
        playSong();
    }
}

function nextSong() {
    if (currentIndex === -1) return;
    let nextIndex = currentIndex + 1;
    if (nextIndex >= currentSongs.length) nextIndex = 0; // Bucle al inicio
    loadAndPlaySong(nextIndex);
}

function prevSong() {
    if (currentIndex === -1) return;
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = currentSongs.length - 1; // Bucle al final
    loadAndPlaySong(prevIndex);
}

// 4. ACTUALIZAR TIEMPOS Y BARRA DE PROGRESO
function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (!duration) return;
    
    // Actualizar barra visual
    const progressPercent = (currentTime / duration) * 100;
    progressBar.value = progressPercent;
    
    // Formatear minutos y segundos
    timeCurrent.textContent = formatTime(currentTime);
    timeTotal.textContent = formatTime(duration);
}

function setProgress(e) {
    const duration = audioElement.duration;
    if (!duration) return;
    const newTime = (e.target.value / 100) * duration;
    audioElement.currentTime = newTime;
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// 5. EVENTOS ESCUCHADORES (LISTENERS)
btnPlay.addEventListener('click', togglePlay);
btnNext.addEventListener('click', nextSong);
btnPrev.addEventListener('click', prevSong);
audioElement.addEventListener('timeupdate', updateProgress);
audioElement.addEventListener('ended', nextSong); // Pasa automáticamente al terminar
progressBar.addEventListener('input', setProgress);
volumeBar.addEventListener('input', (e) => {
    audioElement.volume = e.target.value / 100;
});

// ⚡ 6. SHORTCUTS DE TECLADO (PowerUser)
window.addEventListener('keydown', (e) => {
    // Evita activar atajos si el usuario está escribiendo en un input de búsqueda futuro
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;

    if (e.code === 'Space') {
        e.preventDefault(); // Evita scroll vertical al presionar espacio
        togglePlay();
    } else if (e.code === 'ArrowRight') {
        nextSong();
    } else if (e.code === 'ArrowLeft') {
        prevSong();
    }
});

// Inicializar carga de datos al abrir el frontend
fetchSongs();
