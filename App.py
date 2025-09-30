import os
from flask import Flask, render_template, jsonify

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/songs')
def songs():
    songs_folder = os.path.join(app.static_folder, 'music')
    songs_list = []
    for filename in os.listdir(songs_folder):
        if filename.endswith('.mp3'):
            songs_list.append({
                'title': os.path.splitext(filename)[0],
                'artist': 'Desconocido',  # Puedes mejorar esto si tienes metadatos
                'file_path': f'music/{filename}'
            })
    return jsonify(songs_list)

if __name__ == '__main__':
    app.run(debug=True)

