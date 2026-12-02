from contextlib import asynccontextmanager
from typing import Union

from fastapi import FastAPI
from pydantic import BaseModel

from api.dependencies import blured_cam, location_service, mqtt_broker
from api.routes import camera, payloads, tags, transporters


@asynccontextmanager
async def lifespan(app: FastAPI):
    await mqtt_broker.start()
    await blured_cam.start()
    await location_service.start_publishing()
    yield
    await location_service.stop_publishing()
    await blured_cam.stop()
    await mqtt_broker.stop()


app = FastAPI(lifespan=lifespan)

app.include_router(camera.router)
app.include_router(tags.router)
app.include_router(transporters.router)
app.include_router(payloads.router)


@app.get("/")
def read_root():
    return {"status": True, "detail": "Blured Service Running"}


#
# DEVELOPMENT PURPOSES ONLY
#


class PublishRequest(BaseModel):
    topic: str
    message: Union[dict, str]


@app.post("/publish")
async def publish_message(req: PublishRequest):
    await mqtt_broker.publish(req.topic, req.message)
    return {"status": "sent", "topic": req.topic, "message": req.message}
