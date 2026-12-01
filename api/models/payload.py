from pydantic import BaseModel


class Payload(BaseModel):
    id: int
    location: list[float]
    weight: float
    status: str