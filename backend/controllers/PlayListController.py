from backend.models.PlayList import PlayList
from backend.models.Song import Song

playlist = PlayList()

def load_songs():
    # Rutas relativas a /static (para que el frontend las lea bien)
    playlist.add_song_end(Song("Canción 1", "Artista", "assets/music/cancion1.mp3"))
    playlist.add_song_end(Song("Canción 2", "Artista", "assets/music/cancion2.mp3"))
    playlist.add_song_end(Song("Canción 3", "Artista", "assets/music/cancion3.mp3"))

def get_current_song():
    return playlist.current.song if playlist.current else None

def next_song():
    return playlist.next_song()

def prev_song():
    return playlist.prev_song()

def get_all_songs():
    songs = []
    node = playlist.head
    while node:
        songs.append({
            "title": node.song.title,
            "artist": node.song.artist,
            "file_path": node.song.file_path
        })
        node = node.next
    return songs

def add_song_start(song):
    playlist.add_song_start(song)

def add_song_end(song):
    playlist.add_song_end(song)

def add_song_at(song, pos):
    playlist.add_song_at(song, pos)

def remove_song(pos):
    return playlist.remove_song(pos)
