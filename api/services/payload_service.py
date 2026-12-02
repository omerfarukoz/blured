from typing import Optional
from api.models.payload import Payload


class PayloadService:
    def __init__(self):
        self.payload_list: list[Payload] = []

    def create_payload(self, payload: Payload) -> Payload:
        self.payload_list.append(payload)
        return payload

    def get_payload(self, id: int) -> Optional[Payload]:
        for payload in self.payload_list:
            if payload.id == id:
                return payload
        return None

    def get_payloads(self) -> list[Payload]:
        return self.payload_list

    def update_payload(self, id: int, updated_payload: Payload) -> Optional[Payload]:
        payload = self.get_payload(id)
        if payload:
            payload.location = updated_payload.location
            payload.weight = updated_payload.weight
            payload.status = updated_payload.status
            return payload
        return None