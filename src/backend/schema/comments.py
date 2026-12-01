"Schemas das rotas /posts/{id}/comments e /admin/comments"
from datetime import datetime, timezone
from pydantic import BaseModel, ConfigDict, Field, field_serializer, field_validator


#POST /posts/{post_id}/comments (aberto a qualquer visitante)
class CommentCreate(BaseModel):

    author_name: str = Field(min_length=1, max_length=60)
    content: str = Field(min_length=1, max_length=1000)
    #id do comentário que está sendo respondido (vazio = comentário novo na postagem)
    parent_id: int | None = None

    #tira espaços das pontas: "   " não vale como nome nem como mensagem
    @field_validator("author_name", "content", mode="before")
    @classmethod
    def strip_text(cls, value):

        return value.strip() if isinstance(value, str) else value


#GET /posts/{post_id}/comments, GET /admin/comments e resposta do POST
class CommentResponse(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    post_id: int
    parent_id: int | None
    author_name: str
    content: str
    created_at: datetime

    #o banco guarda UTC sem fuso; devolve com "+00:00" para o navegador converter para a hora de quem está vendo
    @field_serializer("created_at")
    def serialize_created_at(self, value: datetime) -> str:

        return value.replace(tzinfo=timezone.utc).isoformat() if value.tzinfo is None else value.isoformat()
