from pydantic import BaseModel

class Transporter(BaseModel):
    id: int
    current_location: list[float]
    capacity: float
    current_weight: float


class AssignTransporterRequest(BaseModel):
    capacity: float
    current_weight: float = 0.0

