from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

ALARMAS_PATH = os.path.join('data', 'alarmas.json')

def cargar_alarmas():
    if not os.path.exists(ALARMAS_PATH):
        return []
    with open(ALARMAS_PATH, 'r', encoding='utf-8') as f:
        try:
            return json.load(f)
        except:
            return []

def guardar_alarmas(alarmas):
    with open(ALARMAS_PATH, 'w', encoding='utf-8') as f:
        json.dump(alarmas, f, ensure_ascii=False, indent=2)

@app.route('/')
def index():
    alarmas = cargar_alarmas()
    return render_template('index.html', alarmas=alarmas)

@app.route('/api/alarmas', methods=['GET', 'POST', 'DELETE'])
def api_alarmas():
    if request.method == 'GET':
        return jsonify(cargar_alarmas())
    elif request.method == 'POST':
        alarmas = cargar_alarmas()
        nueva = request.json
        alarmas.append(nueva)
        guardar_alarmas(alarmas)
        return jsonify({"ok": True})
    elif request.method == 'DELETE':
        alarmas = cargar_alarmas()
        idx = int(request.args.get('idx'))
        if 0 <= idx < len(alarmas):
            alarmas.pop(idx)
            guardar_alarmas(alarmas)
        return jsonify({"ok": True})

if __name__ == '__main__':
    app.run(debug=True)
