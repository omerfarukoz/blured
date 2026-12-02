import asyncio
import json
from typing import Awaitable, Callable, Optional, Union

from amqtt.broker import Broker
from amqtt.plugins.manager import Plugin

MessageHandler = Callable[[str, str, str], Union[None, Awaitable[None]]]

class _ServerMessagePlugin:
    def __init__(self, on_message: Optional[MessageHandler] = None):
        self.on_message = on_message

    async def on_broker_message_received(self, client_id: str, message):
        topic = message.topic
        data = message.data.decode("utf-8") if isinstance(message.data, (bytes, bytearray)) else str(message.data)

        if self.on_message:
            result = self.on_message(client_id, topic, data)
            if asyncio.iscoroutine(result):
                await result
        else:
            print(f"[MQTT Gelen] ({client_id}) {topic}: {data}")


class MQTT:
    def __init__ (self, ip: str = "0.0.0.0", port: str = "1883", interval: int = 10, anonymous: bool = True, on_message: Optional[MessageHandler] = None):
        self.ip = ip
        self.port = port
        self.interval = interval
        self.anonymous = anonymous
        self.on_message = on_message
        self.broker: Optional[Broker] = None

        self.config = {
            "listeners": {
                "default": {
                    "type": "tcp",
                    "bind": f"{self.ip}:{self.port}",
                }
            },
            "sys_interval": self.interval,
            "auth": {
                "allow-anonymous": self.anonymous,
            },
            "topic-check": {
                "enabled": True,
                "plugins": [],
            },
        }

    async def start(self):
        self.broker = Broker(self.config)
        self.broker.plugins_manager._plugins.append(
            Plugin(
                name="server_message_listener",
                ep=None,
                object=_ServerMessagePlugin(self.on_message),
            )
        )
        await self.broker.start()
        print(f"mqtt broker baslatildi. {self.ip}:{self.port}")

    async def publish(self, topic: str, message: Union[dict, str]):
        if not self.broker:
            raise RuntimeError("mqtt baslatilamadi.")

        payload = json.dumps(message).encode("utf-8") if isinstance(message, dict) else str(message).encode("utf-8")
        await self.broker.internal_message_broadcast(topic, payload)

    


    async def stop(self):
        if self.broker:
            await self.broker.shutdown()

    

    @staticmethod
    async def handle_mqtt_message(client_id: str, topic: str, data: str):
        print(f"Gelen mesaj -> client: {client_id}, topic: {topic}, data: {data}")