"Chama /posts/{id}/comments (público: comentar e responder) e /admin/comments (moderação)"
import requests

from .client import BASE_URL, ApiError, Client


def run(client: Client, ctx: dict) -> None:

    admin = ctx["admin"]
    post_id = ctx["post_id"]
    path = f"/posts/{post_id}/comments"

    #público, sem login: qualquer visitante comenta e responde
    comment = client.call("POST", path, json={"author_name": "Visitante", "content": "Que legal!"})
    assert comment["parent_id"] is None and comment["post_id"] == post_id
    assert comment["created_at"].endswith("+00:00"), "a data deveria vir com o fuso (UTC)"

    reply = client.call("POST", path, json={"author_name": "Ana", "content": "Concordo", "parent_id": comment["id"]})
    assert reply["parent_id"] == comment["id"]

    #resposta de resposta (o site mostra junto da conversa)
    deep = client.call("POST", path, json={"author_name": "Beto", "content": "Também!", "parent_id": reply["id"]})
    assert deep["parent_id"] == reply["id"]

    listed = client.call("GET", path)
    assert [item["id"] for item in listed] == [comment["id"], reply["id"], deep["id"]], "deveria vir do mais antigo ao mais novo"

    #validações: nome ou texto vazio (422) e resposta a um comentário que não existe (404)
    for body, status in (
        ({"author_name": "", "content": "oi"}, 422),
        ({"author_name": "Ana", "content": "   "}, 422),
        ({"author_name": "A" * 61, "content": "oi"}, 422),
        ({"author_name": "Ana", "content": "x" * 1001}, 422),
        ({"author_name": "Ana", "content": "oi", "parent_id": 999999999}, 404),
    ):
        response = requests.post(f"{BASE_URL}{path}", json=body, timeout=10)
        assert response.status_code == status, f"esperava {status}, veio {response.status_code} para {body}"

    #post que não existe
    response = requests.get(f"{BASE_URL}/posts/999999999/comments", timeout=10)
    assert response.status_code == 404, f"esperava 404, veio {response.status_code}"

    #moderação: só admin lista e apaga
    for method, url in (("GET", "/admin/comments"), ("DELETE", f"/admin/comments/{comment['id']}")):
        response = requests.request(method, f"{BASE_URL}{url}", timeout=10)
        assert response.status_code == 401, f"{method} {url} sem login deveria ser 401, veio {response.status_code}"

    everything = admin.call("GET", "/admin/comments")
    assert {comment["id"], reply["id"], deep["id"]} <= {item["id"] for item in everything}

    #apagar o comentário apaga as respostas dele
    admin.call("DELETE", f"/admin/comments/{comment['id']}")
    assert client.call("GET", path) == [], "as respostas deveriam sumir junto"

    #apagar a postagem apaga os comentários dela
    ctx["comment_id"] = client.call("POST", path, json={"author_name": "Carla", "content": "de novo"})["id"]


def delete(client: Client, ctx: dict) -> None:

    #o comentário que sobrou some junto com a postagem (posts.py apaga o post)
    try:
        ctx["admin"].call("DELETE", f"/admin/comments/{ctx['comment_id']}")
    except ApiError:
        pass
