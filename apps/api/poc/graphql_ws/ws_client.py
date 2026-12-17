"""Tiny client that proves the raw WebSocket endpoint works."""
import asyncio

import websockets


async def main() -> None:
    async with websockets.connect("ws://localhost:8000/ws") as websocket:
        for message in ("hello", "centralis"):
            await websocket.send(message)
            print("received:", await websocket.recv())


if __name__ == "__main__":
    asyncio.run(main())
