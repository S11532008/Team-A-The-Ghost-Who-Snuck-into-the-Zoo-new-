"""權威規則（由 main.py 抽出）"""
import random
ANIMALS="豬 貓咪 狗 長頸鹿 貓熊 馬 企鵝 雞 老鼠 鹿 熊 牛 兔子".split()
FUNCS="交換牌 查看牌 透視牌 身分調查牌 隨機牌 反轉牌".split()

class Game:
    def __init__(s,players,rng=None):
        if not 2<=len(players)<=8: raise ValueError("人數須為 2~8 人")
        s.rng=rng or random.Random()
        deck=[{"kind":"animal","name":a} for a in ANIMALS for _ in range(4)]
        deck+=[{"kind":"function","name":f} for f in FUNCS]+[{"kind":"ghost","name":"鬼牌"}]
        s.rng.shuffle(deck)
        s.players=[{"name":p["name"],"avatar":p["avatar"],"hand":deck[i::len(players)]} for i,p in enumerate(players)]
        s.discard=[];s.out=[];s.log=[];s.events=[];s.used=[]
        s.dir=1;s.turn=0;s.version=0;s.phase="handoff";s.loser=None;s.secret=None;s.func_used=False
        for i in range(len(players)): s.pairs(i)
        s.settle()
        s.events=[e for e in s.events if e["type"]=="end"];s.peek=[]
        if s.phase!="over" and s.turn in s.out: s.turn=s.next(s.turn)

    def pairs(s,i):
        seen={}
        for c in list(s.players[i]["hand"]):
            if c["kind"]!="animal": continue
            if c["name"] in seen:
                for x in (seen.pop(c["name"]),c):
                    s.players[i]["hand"].remove(x);s.discard.append(x)
                s.events.append({"type":"pair","by":i,"animal":c["name"]})
            else: seen[c["name"]]=c

    def next(s,i):
        n=len(s.players)
        for k in range(1,n):
            j=(i+s.dir*k)%n
            if j not in s.out and s.players[j]["hand"]: return j

    def settle(s,keep=None):
        if not any(c["kind"]=="animal" for p in s.players for c in p["hand"]):
            for p in s.players:
                s.discard+=[c for c in p["hand"] if c["kind"]=="function"]
                p["hand"]=[c for c in p["hand"] if c["kind"]!="function"]
            keep=None
        for i,p in enumerate(s.players):
            if i not in s.out and i!=keep and not p["hand"]:
                s.out.append(i);s.log.append(f"{p['name']} 手牌出完，安全離場")
        left=[i for i in range(len(s.players)) if i not in s.out]
        if len(left)==1:
            s.phase="over";s.loser=left[0];s.events.append({"type":"end","loser":left[0]})

    def act(s,a):
        if a.get("version")!=s.version: raise ValueError("操作已過時，畫面已更新")
        kind=a.get("type");me=s.players[s.turn];s.events=[]
        if kind=="ready" and s.phase=="handoff":
            for p in s.players: s.rng.shuffle(p["hand"])
            s.phase="turn";s.func_used=False
        elif kind=="function" and s.phase=="turn" and not s.func_used: s.function(a)
        elif kind=="draw" and s.phase=="turn":
            t=s.next(s.turn);hand=s.players[t]["hand"];i=a.get("index")
            if type(i) is not int or not 0<=i<len(hand): raise ValueError("請選擇有效的牌")
            c=hand.pop(i);me["hand"].append(c)
            s.events.append({"type":"draw","from":t,"to":s.turn})
            s.log.append(f"{me['name']} 抽了 {s.players[t]['name']} 一張牌")
            s.secret=f"你抽到了【{c['name']}】";s.pairs(s.turn);s.phase="done";s.settle()
        elif kind=="end" and s.phase=="done":
            s.secret=None;s.peek=[];s.turn=s.next(s.turn);s.phase="handoff"
        else: raise ValueError("現在不能做這個動作")
        s.version+=1

    def function(s,a):
        me=s.players[s.turn];hand=me["hand"]
        card=next((c for c in hand if c["kind"]=="function" and c["name"]==a.get("card")),None)
        if not card: raise ValueError("你沒有這張功能牌")
        effect=a.get("effect") if card["name"]=="隨機牌" else card["name"]
        if effect not in FUNCS or effect=="隨機牌": raise ValueError("請選擇效果")
        t=a.get("target");o=None
        if effect!="反轉牌":
            if type(t) is not int or not 0<=t<len(s.players) or t==s.turn or t in s.out: raise ValueError("請選擇其他在場玩家")
            o=s.players[t]
        if effect=="查看牌":
            i=a.get("index")
            if type(i) is not int or not 0<=i<len(o["hand"]): raise ValueError("請選擇要看的牌")
        hand.remove(card);s.discard.append(card);s.used.append(card["name"]);s.func_used=True
        s.log.append(f"{me['name']} 使用【{card['name']}】"+(f"（{effect}）" if effect!=card["name"] else "")+(f"→{o['name']}" if o else ""))
        if effect=="反轉牌": s.dir*=-1
        elif effect=="交換牌": me["hand"],o["hand"]=o["hand"],me["hand"]
        elif effect=="查看牌": s.secret=f"{o['name']} 的第 {i+1} 張是【{o['hand'][i]['name']}】"
        elif effect=="透視牌": s.secret=f"{o['name']} 的手牌："+"、".join(c["name"] for c in o["hand"])
        else: s.secret=f"{o['name']} "+("持有鬼牌！" if any(c["kind"]=="ghost" for c in o["hand"]) else "沒有鬼牌")
        s.peek=[o["hand"][i]["name"]] if effect=="查看牌" else [c["name"] for c in o["hand"]] if effect=="透視牌" else []
        s.settle(keep=s.turn)

    def view(s):
        private=s.phase in("turn","done")
        return {"version":s.version,"phase":s.phase,"turn":s.turn,"dir":s.dir,"loser":s.loser,"out":s.out,
          "target":None if s.phase=="over" else s.next(s.turn),"log":s.log[-6:],"events":s.events,
          "discard":len(s.discard),"funcUsed":s.func_used,
          "players":[{"name":p["name"],"avatar":p["avatar"],"count":len(p["hand"])} for p in s.players],
          "hand":s.players[s.turn]["hand"] if private else [],"secret":s.secret if private else None,"peek":s.peek if private else []}
