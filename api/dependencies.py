from typing import Dict, List

from api.mqtt.broker import MQTT



from api.services.bluredcam_service import BluredCam, PipelineType
from api.services.identification_service import IdentificationService
from api.services.location_service import LocationService
from api.services.payload_service import PayloadService
from api.services.transporter_service import TransporterService

mqtt_broker = MQTT(on_message=MQTT.handle_mqtt_message)
transporter_service = TransporterService()
payload_service = PayloadService()
unknown_tags: Dict[int, List[float]] = {}

location_service = LocationService(
    mqtt_broker=mqtt_broker,
    transporter_service=transporter_service,
    interval=0.5,
)
identification_service = IdentificationService(
    transporter_service,
    payload_service,
    unknown_tags,
)
blured_cam = BluredCam(
    mode=PipelineType.LIVE,
    video_path=1,
    on_tags_detected=identification_service.handle_detected_tags,
)

