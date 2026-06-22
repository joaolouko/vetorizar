import cv2
import numpy as np
import subprocess
import os

job_dir = "test_potrace"
os.makedirs(job_dir, exist_ok=True)
mask_path = os.path.join(job_dir, "mask.bmp")
svg_mask_path = os.path.join(job_dir, "mask.svg")

# create a 100x100 white image with a 50x50 black square
img = np.ones((100, 100), dtype=np.uint8) * 255
img[25:75, 25:75] = 0

cv2.imwrite(mask_path, img)

cmd = [
    r"c:\Users\joaop\OneDrive\Documentos\GitHub\projetos\vetorizar\backend\bin\potrace\potrace.exe",
    mask_path,
    "-s",
    "-o", svg_mask_path,
    "-t", "5",
    "-a", "1.0"
]

subprocess.run(cmd, check=True)

with open(svg_mask_path, "r") as f:
    print(f.read())
