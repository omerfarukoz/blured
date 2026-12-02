from fastapi import APIRouter
from fastapi.responses import StreamingResponse

from api.dependencies import blured_cam

router = APIRouter(tags=["Camera"])


@router.get("/video_feed")
async def video_feed():
    return StreamingResponse(
        blured_cam.frame_generator(),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )

