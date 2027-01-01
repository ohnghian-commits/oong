"""usage: gen_images.py OUTDIR [id[:seed] ...]   Skips existing files unless ids are given."""
import sys,os,time,torch
from diffusers import StableDiffusionXLPipeline, EulerDiscreteScheduler
from script import SHOTS,STY,NEG
out=sys.argv[1]; want=dict((a.split(":")+["7"])[:2] for a in sys.argv[2:])
p=StableDiffusionXLPipeline.from_pretrained("SG161222/RealVisXL_V5.0_Lightning",torch_dtype=torch.bfloat16,variant="fp16",add_watermarker=False)
p.scheduler=EulerDiscreteScheduler.from_config(p.scheduler.config,timestep_spacing="trailing")
G=float(os.environ.get("CFG","1.0"))  # 1.0 = fast, >1 enables the negative prompt
p.set_progress_bar_config(disable=True)
for i,s in enumerate(SHOTS):
    f=f"{out}/{s['id']}.png"
    if not s["prompt"] or (want and s["id"] not in want) or (not want and os.path.exists(f)): continue
    t=time.time(); seed=int(want.get(s["id"],7))
    with torch.inference_mode():
        im=p(s["prompt"]+STY,negative_prompt=NEG,num_inference_steps=6,guidance_scale=G,width=1344,height=768,
             generator=torch.Generator().manual_seed(seed*100+i)).images[0]
    im.save(f); print(s["id"],round(time.time()-t,1),flush=True)
