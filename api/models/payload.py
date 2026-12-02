from pydantic import BaseModel

class AssignPayloadRequest(BaseModel):
    weight: float
    status: str = "waiting"


class Payload(BaseModel):
    id: int
    location: list[float]
    weight: float
    status: str