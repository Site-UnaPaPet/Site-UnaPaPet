"Rota /admin/uploads (admin envia a imagem) e pasta /uploads (publica, serve as imagens enviadas)"
import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, Request, status
from src.backend.config import Settings
from src.backend.depends import auth_depends
from src.backend.logs import logger

#imagens enviadas ficam em data/uploads (junto do banco SQLite local)
UPLOADS_DIR: Path = Settings(optionals=["URL_DB"]).DATA / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

MAX_BYTES = 5 * 1024 * 1024

#o tipo é descoberto pelo CONTEÚDO do arquivo (os primeiros bytes), nunca pelo nome ou pelo Content-Type que o cliente mandou.
#SVG fica de fora de propósito: ele pode carregar JavaScript
def _extension(data: bytes) -> str | None:

    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"

    if data.startswith(b"\xff\xd8\xff"):
        return ".jpg"

    if data.startswith((b"GIF87a", b"GIF89a")):
        return ".gif"

    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"

    return None


admin_router = APIRouter(
    prefix="/admin/uploads",
    tags=["admin uploads"],
    dependencies=[Depends(auth_depends.require_admin)],
)


#O corpo da requisição é a própria imagem (sem multipart). Devolve o caminho público, ex.: {"url": "/uploads/ab12.webp"}
@admin_router.post("", status_code=status.HTTP_201_CREATED)
async def upload_image(request: Request):

    declared = request.headers.get("content-length")

    if declared is not None and declared.isdigit() and int(declared) > MAX_BYTES:
        raise HTTPException(status_code=status.HTTP_413_CONTENT_TOO_LARGE, detail="Image too large (max 5 MB)")

    data = bytearray()

    async for chunk in request.stream():

        data.extend(chunk)

        if len(data) > MAX_BYTES:
            raise HTTPException(status_code=status.HTTP_413_CONTENT_TOO_LARGE, detail="Image too large (max 5 MB)")

    extension = _extension(bytes(data[:16]))

    if extension is None:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="Only PNG, JPEG, GIF or WebP images")

    name = f"{uuid.uuid4().hex}{extension}"

    (UPLOADS_DIR / name).write_bytes(data)

    logger.success(f"Image {name} uploaded ({len(data)} bytes)")

    return {"url": f"/uploads/{name}"}
