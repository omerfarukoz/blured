from pydantic import BaseModel
from api.services.transporter_service import TransporterService
from api.services.payload_service import PayloadService
from api.mqtt.broker import MQTT

class Task(BaseModel):
    task_id: int
    status: str
    transporter_id: int | None = None
    payload_id: int
    

class TaskService:
    def __init__(self, mqtt_broker: MQTT, transporter_service: TransporterService, payload_service: PayloadService):
        self.mqtt_broker = mqtt_broker
        self.transporter_service = transporter_service
        self.payload_service = payload_service

    pass