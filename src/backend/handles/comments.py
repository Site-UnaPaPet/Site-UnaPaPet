"Rotas /posts/{post_id}/comments (publica) e /admin/comments"
from fastapi import APIRouter, Depends, HTTPException, status
from src.backend.database.operations.manage import ManageOperations
from src.backend.depends import auth_depends, get_ops
from src.backend.schema.comments import CommentCreate, CommentResponse


router = APIRouter(prefix="/posts/{post_id}/comments", tags=["comments"])


@router.get("", response_model=list[CommentResponse])
async def list_comments(post_id: int, ops: ManageOperations = Depends(get_ops)):

    if await ops.get_post(post_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    return await ops.list_comments(post_id)


@router.post("", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
async def create_comment(post_id: int, body: CommentCreate, ops: ManageOperations = Depends(get_ops)):

    if await ops.get_post(post_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")

    #a resposta tem que ser a um comentário que existe e é da mesma postagem
    if body.parent_id is not None:

        parent = await ops.get_comment(body.parent_id)

        if parent is None or parent.post_id != post_id:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")

    return await ops.create_comment(post_id, body.author_name, body.content, body.parent_id)


admin_router = APIRouter(
    prefix="/admin/comments",
    tags=["admin comments"],
    dependencies=[Depends(auth_depends.require_admin)],
)


@admin_router.get("", response_model=list[CommentResponse])
async def admin_list_comments(ops: ManageOperations = Depends(get_ops)):

    return await ops.list_all_comments()


#Apaga o comentário e as respostas dele
@admin_router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def admin_delete_comment(id: int, ops: ManageOperations = Depends(get_ops)):

    if not await ops.delete_comment(id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
