"""Pack lightweight, static display meshes from a local Project Prime art checkout.

Usage: python tools/pack-showcase.py PATH_TO_GAME (NumPy, Pillow).
The output contains positions, sampled vertex colours and triangles only.
"""
from pathlib import Path
import sys
import struct
import numpy as np
from PIL import Image

game = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(game / 'Tools/TransitHD'))
from CookHunterDetail import Body, NAMES, LIVE
from CookHunterEquipment112 import sections

dest = Path(__file__).resolve().parents[1] / "public" / "models"
dest.mkdir(exist_ok=True)


def sample(path, uv):
    pixels = np.asarray(Image.open(path).convert("RGB"))
    h, w = pixels.shape[:2]
    return pixels[((1 - uv[:, 1]) * h).astype(int) % h, (uv[:, 0] * w).astype(int) % w].copy()


def pack(name, pos, rgb, triangles):
    used, remap = np.unique(triangles.ravel(), return_inverse=True)
    pos = pos[used].copy()
    if not np.isfinite(pos).all() or len(used)>65535:
        raise ValueError(name)
    pos -= (pos.min(axis=0) + pos.max(axis=0)) * 0.5
    pos /= np.linalg.norm(pos, axis=1).max()
    with (dest / (name.lower()+'.bin')).open('wb') as output:
        output.write(struct.pack('<4sII', b'PPM1', len(used), triangles.size))
        np.rint(pos * 32767).astype('<i2').tofile(output)
        np.column_stack((rgb[used], np.full(len(used),255))).astype('u1').tofile(output)
        remap.astype('<u2').tofile(output)


for i, name in enumerate(NAMES):
    folder = game / LIVE / name
    body = Body(folder/'Body112_1.bytes', i, 1)
    rgb = sample(folder/'BodyColor.png', body.coating)
    pose = body.stand.copy()
    rest = body.channels[1].view('<f4')
    for slot, tris in body.parts:
        if slot > 8:
            pose[tris] = rest[tris]
            rgb[tris] = [45,220,179] if slot==15 else [171,55,25] if slot==14 else [116,127,136]
    pack(name, pose, rgb, np.concatenate([t for _, t in body.parts]))
    _, pieces = sections(folder/'View1.bytes')
    offset, vertices, faces = 0, [], []
    for _, v, groups in pieces:
        vertices.append(v)
        faces.extend(t+offset for t in groups)
        offset += len(v)
    v = np.vstack(vertices)
    pack(name+'-cannon',v[:,:3],sample(folder/'Paint.png', v[:,6:8]),np.vstack(faces))
