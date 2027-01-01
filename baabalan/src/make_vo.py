"""Narration: one file per line so subtitles are frame-accurate. usage: make_vo.py OUTDIR"""
import sys,os,asyncio,ssl
import edge_tts, edge_tts.communicate as C
from script import SHOTS
ca=os.environ.get("SSL_CERT_FILE")
if ca: C.SSL_CTX=ssl.create_default_context(cafile=ca)
async def main(out):
    sem=asyncio.Semaphore(3)
    async def one(f,t):
        if os.path.exists(f) and os.path.getsize(f)>1000: return
        async with sem:
            for k in range(5):
                try: return await edge_tts.Communicate(t,"ms-MY-OsmanNeural",rate="-10%",pitch="-14Hz").save(f)
                except Exception as e: print("retry",f,repr(e)[:90]); await asyncio.sleep(3*(k+1))
            raise SystemExit("failed "+f)
    await asyncio.gather(*[one(f"{out}/{s['id']}_{i}.mp3",l[0]) for s in SHOTS for i,l in enumerate(s["lines"])])
asyncio.run(main(sys.argv[1]))
