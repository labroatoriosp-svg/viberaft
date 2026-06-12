const API_URL = 'http://127.0.0.1:5000/api';

let currentSongs = [];
let currentIndex = -1;
let isPlaying = false;

// Elementos del DOM Existentes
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

// Nuevos Elementos para el Modal Admin
const adminModal = document.getElementById('admin-modal');
const btnOpenAdmin = document.getElementById('btn-open-admin');
const btnCloseAdmin = document.getElementById('btn-close-admin');
const addSongForm = document.getElementById('add-song-form');

// --- CONTROL DEL MODAL ADMIN ---
btnOpenAdmin.addEventListener('click', () => adminModal.classList.add('open'));
btnCloseAdmin.addEventListener('click', () => adminModal.classList.remove('open'));

// Cerrar modal si hacen click fuera del cuadro
adminModal.addEventListener('click', (e) => {
    if (e.target === adminModal) adminModal.classList.remove('open');
});

// --- ENVIAR NUEVA CANCIÓN A LA API ---
addSongForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Evitar recarga de página

    const newSong = {
        title: document.getElementById('song-title').value,
        artist: document.getElementById('song-artist').value,
        album: document.getElementById('song-album').value || 'Single',
        url_audio: document.getElementById('song-audio').value,
        url_cover: document.getElementById('song-cover').value || 'https://via.placeholder.com/150'
    };

    try {
        const response = await fetch(`${API_URL}/songs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newSong)
        });

        if (response.ok) {
            addSongForm.reset(); // Limpiar el formulario
            adminModal.classList.remove('open'); // Cerrar ventana
            fetchSongs(); // Recargar biblioteca musical en pantalla
        } else {
            alert('Error al guardar la canción.');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('No se pudo conectar con el servidor.');
    }
});

// --- LÓGICA DE REPRODUCCIÓN (IGUAL QUE ANTES) ---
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
        card.addEventListener('click', () => loadAndPlaySong(index));
        songsContainer.appendChild(card);
    });
}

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
    if (nextIndex >= currentSongs.length) nextIndex = 0;
    loadAndPlaySong(nextIndex);
}

function prevSong() {
    if (currentIndex === -1) return;
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) prevIndex = currentSongs.length - 1;
    loadAndPlaySong(prevIndex);
}

function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (!duration) return;
    progressBar.value = (currentTime / duration) * 100;
    timeCurrent.textContent = formatTime(currentTime);
    timeTotal.textContent = formatTime(duration);
}

function setProgress(e) {
    const duration = audioElement.duration;
    if (!duration) return;
    audioElement.currentTime = (e.target.value / 100) * duration;
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

btnPlay.addEventListener('click', togglePlay);
btnNext.addEventListener('click', nextSong);
btnPrev.addEventListener('click', prevSong);
audioElement.addEventListener('timeupdate', updateProgress);
audioElement.addEventListener('ended', nextSong);
progressBar.addEventListener('input', setProgress);
volumeBar.addEventListener('input', (e) => {
    audioElement.volume = e.target.value / 100;
});

window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return; // Desactiva atajos si escribe en el formulario
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.code === 'ArrowRight') nextSong();
    else if (e.code === 'ArrowLeft') prevSong();
});

fetchSongs();
