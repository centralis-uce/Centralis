"""PoC: GraphQL (query + subscription) and a raw WebSocket endpoint with FastAPI."""
import asyncio
from typing import AsyncGenerator

import strawberry
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from strawberry.fastapi import GraphQLRouter
from strawberry.subscriptions import GRAPHQL_TRANSPORT_WS_PROTOCOL, GRAPHQL_WS_PROTOCOL


@strawberry.type
class Query:
    @strawberry.field
    def hello(self, name: str = "Centralis") -> str:
        return f"Hello, {name}!"


@strawberry.type
class Subscription:
    @strawberry.subscription
    async def ticker(self, limit: int = 5) -> AsyncGenerator[int, None]:
        """Pushes 1..limit, one value per second, over a WebSocket."""
        for value in range(1, limit + 1):
            await asyncio.sleep(1)
            yield value


schema = strawberry.Schema(query=Query, subscription=Subscription)
graphql_router = GraphQLRouter(
    schema,
    subscription_protocols=[GRAPHQL_TRANSPORT_WS_PROTOCOL, GRAPHQL_WS_PROTOCOL],
)

app = FastAPI(title="Centralis PoC - GraphQL and WebSockets")
app.include_router(graphql_router, prefix="/graphql")


@app.websocket("/ws")
async def echo(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        while True:
            message = await websocket.receive_text()
            await websocket.send_text(f"echo: {message}")
    except WebSocketDisconnect:
        pass
