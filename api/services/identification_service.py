from api.services.transporter_service import TransporterService
from api.services.payload_service import PayloadService
from typing import Dict, Tuple

class IdentificationService:

    def __init__(self, transporter_service: TransporterService, payload_service: PayloadService, unknown_tags: Dict[int, Tuple[float, float]]):
        self.transporter_service = transporter_service
        self.payload_service = payload_service
        self.unknown_tags = unknown_tags

    async def handle_detected_tags(self, tags: Dict[int, Tuple[float, float]]):
        for tag_id, (nx, ny) in tags.items():
            transporter = await self.transporter_service.get_transporter_by_id(tag_id)
            if transporter is not None:
                transporter.current_location = [nx, ny]
                continue

            payload = self.payload_service.get_payload(tag_id)
            if payload is not None:
                payload.location = [nx, ny]
                continue

            self.unknown_tags[tag_id] = [nx, ny]