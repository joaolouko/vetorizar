import os
import urllib.request
import zipfile
import shutil

POTRACE_URL = "http://potrace.sourceforge.net/download/1.16/potrace-1.16.win64.zip"
REALESRGAN_URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip"

BIN_DIR = os.path.join(os.path.dirname(__file__), "bin")

def download_and_extract(url, extract_to, tool_name):
    print(f"Downloading {tool_name} from {url}...")
    zip_path = os.path.join(BIN_DIR, f"{tool_name}.zip")
    
    urllib.request.urlretrieve(url, zip_path)
    print(f"Extracting {tool_name}...")
    
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(extract_to)
        
    os.remove(zip_path)
    print(f"{tool_name} setup complete.")

def main():
    if not os.path.exists(BIN_DIR):
        os.makedirs(BIN_DIR)

    # Potrace
    potrace_dir = os.path.join(BIN_DIR, "potrace")
    if not os.path.exists(potrace_dir):
        os.makedirs(potrace_dir)
        download_and_extract(POTRACE_URL, potrace_dir, "potrace")
        # Flatten directory if needed
        extracted_folder = os.path.join(potrace_dir, "potrace-1.16.win64")
        if os.path.exists(extracted_folder):
            for file in os.listdir(extracted_folder):
                shutil.move(os.path.join(extracted_folder, file), potrace_dir)
            os.rmdir(extracted_folder)
            
    # Real-ESRGAN
    realesrgan_dir = os.path.join(BIN_DIR, "realesrgan")
    if not os.path.exists(realesrgan_dir):
        os.makedirs(realesrgan_dir)
        download_and_extract(REALESRGAN_URL, realesrgan_dir, "realesrgan")

if __name__ == "__main__":
    main()
