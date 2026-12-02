import asyncio
from typing import Optional

from api.mqtt.broker import MQTT
from api.services.transporter_service import TransporterService


class LocationService:
    def __init__(
        self,
        mqtt_broker: MQTT,
        transporter_service: TransporterService,
        interval: float = 0.5,
    ):
        self.mqtt_broker = mqtt_broker
        self.transporter_service = transporter_service
        self.interval = interval
        self._task: Optional[asyncio.Task] = None

    async def start_publishing(self):
        if self._task is None or self._task.done():
            self._task = asyncio.create_task(self._publish_loop())

    async def _publish_loop(self):
        try:
            while True:
                transporters = await self.transporter_service.get_all_transporters()
                if transporters:
                    for transporter in transporters:
                        await self.mqtt_broker.publish(
                            f"transporters/{transporter.id}/location",
                            {
                                "id": transporter.id,
                                "current_location": transporter.current_location,
                            },
                        )
                await asyncio.sleep(self.interval)
        except asyncio.CancelledError:
            pass

    async def stop_publishing(self):
        if self._task and not self._task.done():
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
