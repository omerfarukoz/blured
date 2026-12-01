import asyncio
from amqtt.broker import Broker

class MQTT:
    def __init__(self, ip: str="0.0.0.0", port: str ="1883", interval: int =10, anonymous: bool=True):
        self.ip = ip
        self.port = port
        self.interval = interval
        self.anonymous = anonymous
        self.broker = None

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
        }        

    async def start(self):
        self.broker = Broker(self.config)
        await self.broker.start()
        print("MQTT Broker 1883 portunda çalışıyor...")

    async def stop(self):
        await self.broker.shutdown()
