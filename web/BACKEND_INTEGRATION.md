# Backend Entegrasyon Rehberi

Frontend uygulaması doğrudan REST API, WebSocket telemetri akışı ve canlı kamera yayınına bağlanacak şekilde yapılandırılmıştır.

## 1. Ortam Değişkenleri (`.env`)

Proje kökünde `.env.example` dosyasını `.env` olarak kopyalayıp değerleri güncelleyin:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000/ws/telemetry
VITE_CAMERA_STREAM_URL=http://localhost:8000/camera/stream
VITE_API_TIMEOUT_MS=8000
```

---

## 2. REST API Uç Noktaları (`src/services/fleetApi.ts`)

### İlk Durum (Snapshot)
`GET /fleet/snapshot`

```json
{
  "vehicles": [
    {
      "id": "veh-1",
      "name": "Mülayim",
      "status": "active",
      "statusNote": "Rota üzerinde ilerliyor",
      "position": [-2.8, 0, 1.2],
      "rotation": 0.4,
      "battery": 87,
      "color": "#FAFAFA"
    }
  ],
  "cargos": [
    {
      "id": "cargo-1",
      "name": "Elektronik Parça Kutusu",
      "weightKg": 4.2,
      "status": "in_transit",
      "position": [-0.2, 0, 1.8],
      "arucoId": 12,
      "assignedTaskId": "task-104"
    }
  ],
  "unknownObjects": [
    {
      "id": "UNK-01",
      "detectedAt": "15:10:42",
      "position": [2.6, 0, 2.0],
      "estimatedSize": [0.85, 0.7, 0.85],
      "confidence": 0.91
    }
  ],
  "tasks": [
    {
      "id": "task-104",
      "code": "Görev 104",
      "title": "Kargo Taşıma",
      "assigneeName": "Enes Kalkan",
      "vehicleId": "veh-1",
      "cargoId": "cargo-1",
      "status": "active",
      "progress": 68,
      "color": "#FAFAFA",
      "route": [[-3.2, 0.04, 1.5], [-0.2, 0.04, 1.8]]
    }
  ]
}
```

### Tanımsız Cisim Kaydetme
`POST /unknown-objects/:id/register`

* **Araç için istek gövdesi:**
  ```json
  { "type": "vehicle", "name": "Kartal 03" }
  ```
* **Yük için istek gövdesi:**
  ```json
  { "type": "cargo", "name": "Medikal Kutu", "weightKg": 4.2 }
  ```
* **Beklenen yanıt:**
  ```json
  { "type": "vehicle", "unknownId": "UNK-01", "vehicle": { "...Vehicle" } }
  ```
  veya
  ```json
  { "type": "cargo", "unknownId": "UNK-01", "cargo": { "...Cargo" } }
  ```

---

## 3. Gerçek Zamanlı WebSocket Mesajları (`src/services/telemetrySocket.ts`)

`VITE_WS_URL` üzerinden gelen JSON mesajları aşağıdaki `type` değerleriyle otomatik işlenir:

* `snapshot` — Tüm filo durumunu yeniler (`FleetSnapshotResponse`)
* `vehicle.updated` / `vehicle.removed`
* `cargo.updated` / `cargo.removed`
* `unknown.detected` / `unknown.removed`
* `task.updated` / `task.removed`

---

## 4. Üst Kamera Yayını

`VITE_CAMERA_STREAM_URL` adresine MJPEG (ör. FastAPI `StreamingResponse`, Flask, ROS `web_video_server`) veya HTTP görüntü akışı bağlandığında `OverheadCameraPanel` doğrudan canlı yayını gösterir.
