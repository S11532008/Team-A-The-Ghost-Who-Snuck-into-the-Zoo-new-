from threading import Lock
from flask import Flask,jsonify,request
from rules import Game
app=Flask(__name__);app.config['SEND_FILE_MAX_AGE_DEFAULT']=0;game=None;lock=Lock()

@app.get("/")
def home(): return app.send_static_file("index.html")

@app.get("/api/state")
def state(): return jsonify(state=game.view() if game else None)

@app.post("/api/new")
def new():
    global game
    try:
        ps=[{"name":str(p["name"])[:8] or "玩家","avatar":int(p["avatar"])%15} for p in request.get_json()["players"]]
        with lock: game=Game(ps)
    except (ValueError,KeyError,TypeError) as e: return jsonify(error=str(e)),400
    return state()

@app.post("/api/action")
def action():
    with lock:
        if not game: return jsonify(error="尚未開局",state=None),409
        try: game.act(request.get_json(silent=True) or {})
        except ValueError as e: return jsonify(error=str(e),state=game.view()),409
        return state()

if __name__=="__main__": 
    import threading,webbrowser
    threading.Timer(1,webbrowser.open,["http://127.0.0.1:5005"]).start()
    app.run(port=5005)
