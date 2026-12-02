from fastapi import APIRouter

from api.dependencies import payload_service

router = APIRouter(tags=["Payloads"])


@router.get("/payloads")
async def get_payloads():
    return payload_service.get_payloads()

