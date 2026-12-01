"Chama /admin/uploads (envio de imagem) e confere que ela fica pública em /uploads"
import requests

from .client import BASE_URL, Client

#PNG mínimo (só os primeiros bytes importam: a API descobre o tipo pelo conteúdo)
PNG = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32


def run(client: Client, ctx: dict) -> None:

    admin = ctx["admin"]
    sent = admin.call("POST", "/admin/uploads", data=PNG, content_type="image/png")

    assert sent["url"].startswith("/uploads/") and sent["url"].endswith(".png")

    #pública, sem token: é o que o site usa para mostrar a imagem
    response = requests.get(f"{BASE_URL}{sent['url']}", timeout=10)
    assert response.status_code == 200 and response.content == PNG, "a imagem enviada deveria abrir em /uploads"
    print(f"200  GET {sent['url']}")

    #SVG/texto não é aceito (415) e sem login não envia (401)
    for body in (b"<svg onload=alert(1)></svg>", b"qualquer coisa"):

        response = requests.post(f"{BASE_URL}/admin/uploads", data=body, timeout=10, cookies=admin.session.cookies)
        assert response.status_code == 415, f"esperava 415, veio {response.status_code}"

    response = requests.post(f"{BASE_URL}/admin/uploads", data=PNG, timeout=10)
    assert response.status_code == 401, f"esperava 401, veio {response.status_code}"
