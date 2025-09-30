# backend/services/FileService.py

import os

class FileService:
    @staticmethod
    def load_files_from_directory(directory):
        """Carga todos los archivos de un directorio y devuelve la lista de rutas."""
        files = []
        if os.path.exists(directory):
            for file in os.listdir(directory):
                if file.endswith((".mp3", ".wav", ".ogg")):  # Ajusta formatos según tu proyecto
                    files.append(os.path.join(directory, file))
        return files
