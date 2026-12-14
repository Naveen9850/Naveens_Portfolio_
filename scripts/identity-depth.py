"""Create the private-to-local portrait derivatives used by the Identity Lab.

Supply a local Depth Anything V2 Small ONNX file as the first argument. This
script has no network code and writes only the preview's derived textures.
"""

from pathlib import Path
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps
from scipy import ndimage


ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'public' / 'media' / 'identity'
DEST.mkdir(parents=True, exist_ok=True)

image = ImageOps.exif_transpose(Image.open(ROOT / 'references' / 'profile-photo.jpeg')).convert('RGB')
image.thumbnail((816, 979), Image.Resampling.LANCZOS)
width, height = image.size
rgb = np.asarray(image, dtype=np.float32) / 255
spread = rgb.max(axis=2) - rgb.min(axis=2)
background_candidates = (rgb.min(axis=2) > .76) & (spread < .12)
border = np.zeros((height, width), dtype=bool)
border[[0, -1], :] = background_candidates[[0, -1], :]
border[:, [0, -1]] = background_candidates[:, [0, -1]]
background = ndimage.binary_propagation(border, mask=background_candidates)
opaque = ndimage.binary_fill_holes(~background)
opaque = ndimage.binary_opening(opaque, iterations=1)
opaque[-1] = opaque[-2]
alpha = ndimage.gaussian_filter(opaque.astype(np.float32), .85)
alpha[alpha < .02] = 0

options = ort.SessionOptions()
options.intra_op_num_threads = 5
options.inter_op_num_threads = 1
session = ort.InferenceSession(str(Path(sys.argv[1]).resolve()), sess_options=options, providers=['CPUExecutionProvider'])
model_input = session.get_inputs()[0]
shape = model_input.shape
h = shape[-2] if isinstance(shape[-2], int) else 518
w = shape[-1] if isinstance(shape[-1], int) else 448
tensor = np.asarray(image.resize((w, h), Image.Resampling.BICUBIC), dtype=np.float32) / 255
tensor = (tensor - np.array([.485, .456, .406], dtype=np.float32)) / np.array([.229, .224, .225], dtype=np.float32)
estimate = session.run(None, {model_input.name: tensor.transpose(2, 0, 1)[None]})[0].squeeze()
mapped = np.asarray(Image.fromarray(estimate).resize((width, height), Image.Resampling.BICUBIC))
lo, hi = np.percentile(mapped[alpha > .96], (2, 98))
depth = np.clip((mapped - lo) / max(hi - lo, 1e-6), 0, 1)
depth = ndimage.gaussian_filter(depth, 1.15)

# Use the nearest subject color to remove the photographic white spill at the matte edge.
interior = ndimage.binary_erosion(opaque, iterations=2)
nearest = ndimage.distance_transform_edt(~interior, return_distances=False, return_indices=True)
infill = rgb[nearest[0], nearest[1]]
edge = np.clip((.95 - alpha) * 1.1, 0, 1)[..., None]
rgb = rgb * (1 - edge) + infill * edge
luma = np.sum(rgb * np.array([.2126, .7152, .0722]), axis=2, keepdims=True)
portrait = rgb * .64 + luma * .36
x = np.linspace(0, 1, width)[None, :, None]
y = np.linspace(0, 1, height)[:, None, None]
key = .81 + .28 * np.exp(-((x - .40) / .43) ** 2)
portrait = np.clip((portrait - .045) * 1.10 * key, 0, 1)
warm = np.clip((x - .51) * .34, 0, .18) * (1 - y * .45)
portrait = np.clip(portrait * (1 + warm * np.array([.88, .13, -.55])), 0, 1)
clothing = np.clip((y - .67) / .26, 0, 1)
portrait *= 1 - clothing * .29

rgba = np.concatenate((portrait, alpha[..., None]), axis=2)
Image.fromarray(np.uint8(np.clip(rgba * 255, 0, 255))).save(DEST / 'portrait.webp', quality=90, method=6)
Image.fromarray(np.uint8(depth * 255)).save(DEST / 'portrait-depth.webp', lossless=True, method=6)
print(f'Local depth and portrait matte created ({width}×{height}).')
