import random,unittest
from rules import Game
from app import app
def make(n,seed=1): return Game([{"name":str(i),"avatar":i} for i in range(n)],random.Random(seed))
class Rules(unittest.TestCase):
    def test_full_games(s):
        for n in range(2,9):
            for seed in range(30):
                g=make(n,seed)
                for _ in range(20000):
                    if g.phase=="over": break
                    a={"version":g.version,"type":{"handoff":"ready","turn":"draw","done":"end"}[g.phase]}
                    if a["type"]=="draw":
                        t=g.next(g.turn);s.assertTrue(g.players[t]["hand"]);a["index"]=g.rng.randrange(len(g.players[t]["hand"]))
                    g.act(a)
                    s.assertEqual(len(g.discard)+sum(len(p["hand"]) for p in g.players),59)
                s.assertEqual(g.phase,"over")
                s.assertEqual([c["kind"] for p in g.players for c in p["hand"]],["ghost"])
    def test_reverse_privacy_stale(s):
        g=make(4);s.assertEqual(g.view()["hand"],[]);s.assertEqual(g.next(0),1);g.dir=-1;s.assertEqual(g.next(0),3)
        with s.assertRaises(ValueError): g.act({"type":"ready","version":9})
    def test_api(s):
        c=app.test_client()
        s.assertEqual(c.post("/api/new",json={"players":[]}).status_code,400)
        s.assertEqual(c.post("/api/new",json={"players":[{"name":"a","avatar":0}]*2}).status_code,200)
unittest.main()
