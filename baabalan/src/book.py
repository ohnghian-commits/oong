"""Production book (Markdown) from script + timeline. usage: book.py WORK OUT.md"""
import sys,json
from script import *
TL=json.load(open(sys.argv[1]+"/timeline.json")); tc=lambda v:f"{int(v//60):02}:{v%60:04.1f}"
SND=dict(night="Night insects and crickets, wind in leaves, low drone",tension="Deep drone, high dissonant strings, slow heartbeat pulse, insects fall away",title="Large gong, full strings, low drone",
 dusk="Early crickets, a few last birds, sparse gong-row notes",indoor="Lamp-flame crackle, muffled insects, wooden creaks",water="Water lapping under the stilts, insects, low strings",
 day="Birdsong, light wind, gentle gong-row and reed",mystic="Drone, sparse gong-row motif, flame crackle",search="Heartbeat pulse, torch crackle, footsteps, rising strings",
 dawnrise="Strings swell, pulse slows, first birds",map="Archive tone: soft drone, strings, gong-row notes",home="Warm strings, free-reed breaths (sompoton-inspired), flame crackle",
 nightcall="Wind rises, one distant animal call, drone",sunrise="Rooster crows, birdsong, warm strings and reed",morning="Birdsong, warm strings, gong-row",closing="Warm strings, gong-row motif, slow fade to silence")
MAP=["Archival map of Southeast Asia, North Borneo glowing","Sabah and Peninsular Malaysia light up","The Philippines light up","Bali, Kalimantan and West Sumatra light up","Thailand, Laos and Cambodia light up"]
IMG=dict(user1="Supplied still: a flying fox gliding past a full moon, framed by jungle leaves",user2="Supplied still: a thatched stilt house beside flooded paddies under a full moon",user3="Supplied still: a lamplit water village on stilts in mist (modern overhead wires removed)")
CRE=dict(cross="the silhouette of a long-haired head with trailing organs drifts across the moon",rise="a dark silhouette of a head with trailing organs rises through the moonbeams",fly="the silhouette flies over the rooftops",hover="the silhouette hovers above the roof",flee="the silhouette races home ahead of the light",last="a tiny, ambiguous shape crosses the sky")
o=["# THE BAABALAN: The Head That Flew in the Night","","Production book. Malay narration, English subtitles. Based on the work of Emmanuel Francis Tendahal.","",
f"Running time {tc(TL['dur'])} · 1920×1080 · 24 fps · {len(SHOTS)} shots","",
"**Narrator direction:** mature male voice, deep, calm, unhurried. Never theatrical. Let the pauses work; drop in volume, not pitch, for the frightening lines.","",
"**Continuity for every AI prompt:** 16:9, 24 fps, 1960s North Borneo, thatched or plank stilt houses, cotton shirts and sarongs, kerosene light only. Amber interiors, deep green jungle, dark blue night, natural gold sunrise. The creature is only ever a silhouette.","",
f"**Negative prompt for every shot:** {NEG}",""]
ch=None
for n,(s,t) in enumerate(zip(SHOTS,TL["shots"]),1):
    if s["id"]=="title": o+=["## Title sequence",""]
    elif s["id"]=="h1": o+=["## Opening hook",""]
    elif s["id"]=="end": o+=["## Closing cards",""]
    elif s["ch"]!=ch and s["ch"]: o+=[f"## Chapter {s['ch']}: {CHAPTERS[s['ch']][1]}","",f"*{CHAPTERS[s['ch']][0]}*",""]
    ch=s["ch"]; cr=next((CRE[x.split(":")[1]] for x in s["fx"] if x.startswith("creature")),None)
    if s.get("kind")=="map": v=MAP[s["stage"]]; pr=f"Animated vintage parchment map of Southeast Asia, dark sea, sepia land, {v.lower()}, slow camera glide"
    elif s["id"]=="end": v="Black. Two text cards."; pr="None (titles only)"
    else:
        v=IMG[s["img"]] if s.get("img") else s["prompt"][0].upper()+s["prompt"][1:]; base=(IMG[s["img"]].split(": ",1)[1] if s.get("img") else s["prompt"]); pr=f"{base}{'; '+cr if cr else ''}. {s['shot']}{STY.replace(', ',' ',1)}"
        if cr: v+=f". In frame: {cr}"
    o+=[f"### Scene {n} · {tc(t['a'])} – {tc(t['b'])}","",f"- **Visual:** {v}",f"- **Camera:** {s['shot']}",f"- **AI video prompt:** {pr}",f"- **Sound:** {SND[s['snd']]}"]
    if "chapter" in s["fx"]: o.append(f"- **On-screen text:** BAB {s['ch']} / {CHAPTERS[s['ch']][0]} / {CHAPTERS[s['ch']][1]}")
    if s["id"]=="title": o.append("- **On-screen text:** THE BAABALAN / The Head That Flew in the Night / Kepala yang Terbang pada Waktu Malam / Berdasarkan karya Emmanuel Francis Tendahal")
    if s["id"]=="end": o.append("- **On-screen text:** THE BAABALAN / The Head That Flew in the Night. / A childhood legend of North Borneo. / Based on the work of Emmanuel Francis Tendahal. Second card: folklore and AI-generation notice in both languages.")
    if s["lines"]:
        o+=["","| Narration (Bahasa Melayu) | English subtitle |","|---|---|"]+[f"| {a} | {b} |" for a,b,_ in s["lines"]]
    o.append("")
open(sys.argv[2],"w").write("\n".join(o))
