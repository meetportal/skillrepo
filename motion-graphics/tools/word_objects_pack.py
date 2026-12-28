"""Pack rendered objects as small WebP with alpha: word_objects_pack.py <png folder> <studio/public/word-objects>"""
import sys, glob, os
from PIL import Image
for p in sorted(glob.glob(sys.argv[1] + "/*.png")):
    Image.open(p).save(os.path.join(sys.argv[2], os.path.basename(p)[:-4] + ".webp"), quality=93, alpha_quality=100, method=6)
