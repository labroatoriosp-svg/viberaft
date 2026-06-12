import os
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

# Cargar variables de entorno desde el archivo .env
load_dotenv()

app = Flask(__name__)
# Habilitar CORS para que el frontend en Cloudflare pueda consultar la API
CORS(app)

DATABASE = os.path.join(os.path.dirname(__file__), 'database.db')

def get_db_connection():
    """Establece una conexión limpia con la base de datos SQLite."""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row  # Permite acceder a las columnas por nombre (tipo diccionario)
    return conn

def init_db():
    """Crea las tablas necesarias si aún no existen."""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Tabla de canciones (Songs)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS songs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            artist TEXT NOT NULL,
            album TEXT,
            url_audio TEXT NOT NULL,
            url_cover TEXT
        )
    ''')
    
    # Tabla de playlists
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS playlists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL
        )
    ''')

    # Tabla intermedia para asociar canciones a playlists (Muchos a Muchos)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS playlist_songs (
            playlist_id INTEGER,
            song_id INTEGER,
            PRIMARY KEY (playlist_id, song_id),
            FOREIGN KEY (playlist_id) REFERENCES playlists (id) ON DELETE CASCADE,
            FOREIGN KEY (song_id) REFERENCES songs (id) ON DELETE CASCADE
        )
    ''')
    
    conn.commit()
    conn.close()

# --- RUTAS DE LA API (ENDPOINTS) ---

@app.route('/api/health', methods=['GET'])
def health_check():
    """Ruta simple para verificar que la API está viva."""
    return jsonify({"status": "healthy", "app": "VibeRaft API"}), 200

@app.route('/api/songs', methods=['GET'])
def get_songs():
    """Obtiene todas las canciones disponibles en la base de datos."""
    conn = get_db_connection()
    songs = conn.execute('SELECT * FROM songs').fetchall()
    conn.close()
    
    # Convertir los resultados de SQLite a una lista de diccionarios JSON
    return jsonify([dict(song) for song in songs]), 200

@app.route('/api/songs', methods=['POST'])
def add_song():
    """Añade una nueva canción de manera manual (temporal para pruebas)."""
    data = request.get_json()
    
    if not data or 'title' not in data or 'artist' not in data or 'url_audio' not in data:
        return jsonify({"error": "Faltan campos obligatorios (title, artist, url_audio)"}), 400
        
    title = data['title']
    artist = data['artist']
    album = data.get('album', 'Single')
    url_audio = data['url_audio']
    url_cover = data.get('url_cover', 'https://via.placeholder.com/150') # Portada por defecto

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        'INSERT INTO songs (title, artist, album, url_audio, url_cover) VALUES (?, ?, ?, ?, ?)',
        (title, artist, album, url_audio, url_cover)
    )
    conn.commit()
    new_id = cursor.lastrow_id
    conn.close()

    return jsonify({"message": "Canción añadida con éxito", "id": new_id}), 201


if __name__ == '__main__':
    # Inicializar las tablas al arrancar el servidor
    init_db()
    # Ejecutar en modo desarrollo local
    app.run(debug=True, port=5000)
