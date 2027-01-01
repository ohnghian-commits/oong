"""Depth maps for parallax. usage: depth.py WORK (skips existing)"""
import sys,os,numpy as np,torch
W_=sys.argv[1]; sys.argv=[sys.argv[0],W_]
from transformers import AutoModelForDepthEstimation as M
import cv2
from script import SHOTS
from render import plate
m=M.from_pretrained("depth-anything/Depth-Anything-V2-Small-hf").eval(); os.makedirs(f"{W_}/depth",exist_ok=True)
for s in SHOTS:
    f=f"{W_}/depth/{s['id']}.npy"; src=f"{W_}/img/{s['id']}.png"
    if s.get("kind") or os.path.exists(f) or not(s.get("img") or os.path.exists(src)): continue
    x=cv2.cvtColor(cv2.resize(plate(s),(924,518)),cv2.COLOR_BGR2RGB).astype(np.float32)/255; x=(x-[.485,.456,.406])/[.229,.224,.225]
    with torch.inference_mode(): d=m(torch.tensor(x.transpose(2,0,1)[None],dtype=torch.float32)).predicted_depth[0].numpy()
    lo,hi=np.percentile(d,[1,99]); np.save(f,np.clip((d-lo)/(hi-lo+1e-6),0,1).astype(np.float16)); print(s["id"],end=" ",flush=True)
