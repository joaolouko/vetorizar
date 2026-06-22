import os
import subprocess
import cv2
import numpy as np
from PIL import Image

BIN_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "bin")
POTRACE_EXE = os.path.join(BIN_DIR, "potrace", "potrace.exe")
REALESRGAN_EXE = os.path.join(BIN_DIR, "realesrgan", "realesrgan-ncnn-vulkan.exe")

async def process_image(input_path: str, job_dir: str, num_colors: int = 16, upscale: bool = True, smoothing: float = 1.0) -> str:
    """
    Main processing pipeline.
    """
    current_img_path = input_path
    
    # 1. Upscale
    if upscale and os.path.exists(REALESRGAN_EXE):
        upscaled_path = os.path.join(job_dir, "upscaled.png")
        # Run realesrgan
        cmd = [
            REALESRGAN_EXE,
            "-i", current_img_path,
            "-o", upscaled_path,
            "-n", "realesrgan-x4plus", # Model name
            "-s", "4", # Scale 4x (x4 model requires 4 to avoid tile bugs)
            "-f", "png"
        ]
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            current_img_path = upscaled_path
        except subprocess.CalledProcessError as e:
            print(f"Upscale failed: {e}. Skipping upscale.")
    
    # 2. Pre-processing (OpenCV)
    img = cv2.imread(current_img_path, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not read image file.")
        
    # Convert to RGB
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    
    # Bilateral filter for noise removal while preserving edges
    img = cv2.bilateralFilter(img, d=9, sigmaColor=75, sigmaSpace=75)
    
    # Optional contrast enhancement could go here
    
    # 3. Color Quantization (K-Means)
    Z = img.reshape((-1, 3))
    Z = np.float32(Z)
    
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 10, 1.0)
    # Convert num_colors to int explicitly
    K = int(num_colors)
    _, labels, centers = cv2.kmeans(Z, K, None, criteria, 10, cv2.KMEANS_RANDOM_CENTERS)
    
    centers = np.uint8(centers)
    res = centers[labels.flatten()]
    quantized_img = res.reshape((img.shape))
    
    height, width, _ = quantized_img.shape
    
    # 4. Segmentation & Vectorization
    svg_paths = []
    global_transform = ""
    
    for i, color in enumerate(centers):
        # Create a mask for this color
        mask = cv2.inRange(quantized_img, color, color)
        
        # If mask is empty, skip
        if cv2.countNonZero(mask) == 0:
            continue
            
        # Potrace requires a binary BMP image (black and white)
        # We invert the mask because potrace traces black pixels
        inverted_mask = cv2.bitwise_not(mask)
        
        mask_path = os.path.join(job_dir, f"mask_{i}.bmp")
        cv2.imwrite(mask_path, inverted_mask)
        
        # Run potrace
        svg_mask_path = os.path.join(job_dir, f"mask_{i}.svg")
        cmd = [
            POTRACE_EXE,
            mask_path,
            "-s", # SVG output
            "-o", svg_mask_path,
            "-t", "5", # turdsize (suppress small spots)
            "-a", str(smoothing) # alphamax (corner threshold, smoothing)
        ]
        
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            # Read the generated SVG and extract paths
            with open(svg_mask_path, "r") as f:
                content = f.read()
                
                # Extract the transform if not already found
                if not global_transform:
                    import re
                    transform_match = re.search(r'<g\s+transform="([^"]+)"', content)
                    if transform_match:
                        global_transform = transform_match.group(1)

                # Extract path d="..."
                import re
                paths = re.findall(r'<path[^>]*d="([^"]*)"', content)
                for p in paths:
                    # Convert color to hex
                    hex_color = "#{:02x}{:02x}{:02x}".format(color[0], color[1], color[2])
                    svg_paths.append((p, hex_color))
        except Exception as e:
            print(f"Potrace failed for color {color}: {e}")
            continue

    # 5. Assembly
    final_svg_path = os.path.join(job_dir, "final.svg")
    with open(final_svg_path, "w") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="{width}" height="{height}" viewBox="0 0 {width} {height}">\n')
        if global_transform:
            f.write(f'  <g transform="{global_transform}">\n')
        for path, color in svg_paths:
            # fill-rule="evenodd" is often used by potrace
            f.write(f'    <path d="{path}" fill="{color}" stroke="none" fill-rule="evenodd" />\n')
        if global_transform:
            f.write('  </g>\n')
        f.write("</svg>\n")
        
    return final_svg_path
