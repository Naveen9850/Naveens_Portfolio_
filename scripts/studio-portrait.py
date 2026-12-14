"""Prepare local web textures from the supplied transparent hero.png."""

from pathlib import Path
import sys
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
out = root/'public/media/studio'
out.mkdir(parents=True, exist_ok=True)
source = ImageOps.exif_transpose(Image.open(root/'references/hero.png')).convert('RGBA')
source.thumbnail((1000,1095), Image.Resampling.LANCZOS)
source.save(out/'hero.webp', quality=91, method=6)
flat = Image.new('RGBA', source.size, (156,161,146,255))
flat.alpha_composite(source)
settings = ort.SessionOptions(); settings.intra_op_num_threads=5
session=ort.InferenceSession(str(Path(sys.argv[1]).resolve()), sess_options=settings, providers=['CPUExecutionProvider'])
tensor=np.asarray(flat.convert('RGB').resize((476,518),Image.Resampling.BICUBIC),dtype=np.float32)/255
tensor=(tensor-np.array([.485,.456,.406],dtype=np.float32))/np.array([.229,.224,.225],dtype=np.float32)
depth=session.run(None,{session.get_inputs()[0].name:tensor.transpose(2,0,1)[None]})[0].squeeze()
depth=np.asarray(Image.fromarray(depth).resize(source.size,Image.Resampling.BICUBIC))
keep=np.asarray(source.getchannel('A'))>247
lo,hi=np.percentile(depth[keep],[2,98])
Image.fromarray(np.uint8(np.clip((depth-lo)/(hi-lo),0,1)*255)).save(out/'hero-depth.webp',lossless=True,method=6)
print(f'Hero source converted locally at {source.width} × {source.height}, with alpha and inferred depth.')
