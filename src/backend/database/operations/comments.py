"Operações da tabela comments"
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from src.backend.logs import logger
from src.backend.exceptions import DatabaseOperationError
from src.backend.database.models import Comments


class CommentsOperations:

    def __init__(self, session: AsyncSession) -> None:

        self.session = session

    async def create_comment(self, post_id: int, author_name: str, content: str, parent_id: int | None = None) -> Comments:

        logger.info(f"Creating comment on post id={post_id}...")

        try:

            async with self.session.begin():

                obj = Comments(post_id=post_id, parent_id=parent_id, author_name=author_name, content=content)
                self.session.add(obj)
                await self.session.flush()

                logger.success(f"Comment created (id={obj.id})")
                return obj

        except Exception as error:

            logger.error(f"create_comment failed: {error}")
            raise DatabaseOperationError(error) from error

    async def get_comment(self, comment_id: int) -> Comments | None:

        logger.info(f"Getting comment id={comment_id}...")

        try:

            async with self.session.begin():

                return await self.session.get(Comments, comment_id)

        except Exception as error:

            logger.error(f"get_comment failed: {error}")
            raise DatabaseOperationError(error) from error

    #Comentários de uma postagem, do mais antigo ao mais novo (quem monta a árvore de respostas é o site)
    async def list_comments(self, post_id: int) -> list[Comments]:

        logger.info(f"Listing comments of post id={post_id}...")

        try:

            async with self.session.begin():

                result = await self.session.execute(
                    select(Comments).where(Comments.post_id == post_id).order_by(Comments.created_at, Comments.id)
                )
                return list(result.scalars().all())

        except Exception as error:

            logger.error(f"list_comments failed: {error}")
            raise DatabaseOperationError(error) from error

    #Todos os comentários, do mais novo ao mais antigo (moderação do admin)
    async def list_all_comments(self) -> list[Comments]:

        logger.info("Listing all comments...")

        try:

            async with self.session.begin():

                result = await self.session.execute(select(Comments).order_by(Comments.created_at.desc(), Comments.id.desc()))
                return list(result.scalars().all())

        except Exception as error:

            logger.error(f"list_all_comments failed: {error}")
            raise DatabaseOperationError(error) from error

    #Apaga o comentário e todas as respostas dele (e as respostas das respostas)
    async def delete_comment(self, comment_id: int) -> bool:

        logger.info(f"Deleting comment id={comment_id}...")

        try:

            async with self.session.begin():

                obj = await self.session.get(Comments, comment_id)

                if obj is None:
                    logger.warning(f"Comment id={comment_id} not found")
                    return False

                pending = [obj.id]
                everyone = [obj]

                while pending:

                    result = await self.session.execute(select(Comments).where(Comments.parent_id.in_(pending)))
                    children = list(result.scalars().all())
                    everyone.extend(children)
                    pending = [child.id for child in children]

                for item in reversed(everyone):
                    await self.session.delete(item)

                await self.session.flush()

                logger.success(f"Comment id={comment_id} deleted (with {len(everyone) - 1} replies)")
                return True

        except Exception as error:

            logger.error(f"delete_comment failed: {error}")
            raise DatabaseOperationError(error) from error
