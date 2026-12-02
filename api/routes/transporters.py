from fastapi import APIRouter

from api.dependencies import transporter_service

router = APIRouter(tags=["Transporters"])


@router.get("/transporters")
async def get_transporters():
    return await transporter_service.get_all_transporters()

