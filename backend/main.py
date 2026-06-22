from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os
import shutil
import uuid
import tempfile
from services import image_processor

app = FastAPI(title="Vectorizer API")

# Allow CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TEMP_DIR = os.path.join(tempfile.gettempdir(), "vectorizer_api")
if not os.path.exists(TEMP_DIR):
    os.makedirs(TEMP_DIR)

@app.post("/api/vectorize")
async def vectorize_image(
    file: UploadFile = File(...),
    colors: int = Form(16),
    upscale: bool = Form(True),
    smoothing: float = Form(1.0)
):
    if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
        raise HTTPException(status_code=400, detail="Invalid file type. Upload PNG, JPG, or WEBP.")

    # Create a unique job directory
    job_id = str(uuid.uuid4())
    job_dir = os.path.join(TEMP_DIR, job_id)
    os.makedirs(job_dir)
    
    input_path = os.path.join(job_dir, file.filename)
    
    with open(input_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    try:
        # Process the image
        svg_output_path = await image_processor.process_image(
            input_path=input_path,
            job_dir=job_dir,
            num_colors=colors,
            upscale=upscale,
            smoothing=smoothing
        )
        
        # Return the resulting SVG
        return FileResponse(
            svg_output_path, 
            media_type="image/svg+xml",
            filename=f"vectorized_{job_id}.svg"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
