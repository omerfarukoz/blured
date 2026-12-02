from fastapi import APIRouter, HTTPException

from api.dependencies import payload_service, transporter_service, unknown_tags
from api.models.payload import AssignPayloadRequest, Payload
from api.models.transporter import AssignTransporterRequest, Transporter

router = APIRouter(tags=["Tags"])


@router.get("/unknown-tags")
async def get_unknown_tags():
    return {"unknown_tags": unknown_tags}


@router.post("/tags/{tag_id}/assign-transporter")
async def assign_transporter(tag_id: int, req: AssignTransporterRequest):
    if await transporter_service.get_transporter_by_id(tag_id) is not None:
        raise HTTPException(status_code=400, detail="Bu tag zaten arac olarak kayitli.")
    if payload_service.get_payload(tag_id) is not None:
        raise HTTPException(status_code=400, detail="Bu tag zaten yuk olarak kayitli.")

    initial_location = unknown_tags.pop(tag_id, [0.0, 0.0])
    transporter = Transporter(
        id=tag_id,
        current_location=initial_location,
        capacity=req.capacity,
        current_weight=req.current_weight,
    )
    return await transporter_service.create_transporter(transporter)


@router.post("/tags/{tag_id}/assign-payload")
async def assign_payload(tag_id: int, req: AssignPayloadRequest):
    if payload_service.get_payload(tag_id) is not None:
        raise HTTPException(status_code=400, detail="Bu tag zaten yuk olarak kayitli.")
    if await transporter_service.get_transporter_by_id(tag_id) is not None:
        raise HTTPException(status_code=400, detail="Bu tag zaten arac olarak kayitli.")

    initial_location = unknown_tags.pop(tag_id, [0.0, 0.0])
    payload = Payload(
        id=tag_id,
        location=initial_location,
        weight=req.weight,
        status=req.status,
    )
    return payload_service.create_payload(payload)
