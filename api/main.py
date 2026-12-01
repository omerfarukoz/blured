from contextlib import asynccontextmanager
from fastapi import FastAPI
from api.mqtt.broker import MQTT
import asyncio

mqtt = MQTT()

@asynccontextmanager
async def lifespan(app: FastAPI):
    await mqtt.start()
    yield
    await mqtt.stop()

app = FastAPI(lifespan=lifespan)

@app.get("/")
def read_root():
    return {"Hello": "World"}
    