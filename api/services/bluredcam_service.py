import asyncio
from typing import Awaitable, Callable, Dict, Optional, Tuple, Union

import cv2
import numpy as np

CORNER_IDS = {0, 1, 2, 3}

TagsMap = Dict[int, Tuple[float, float]]
TagsCallback = Callable[[TagsMap], Union[None, Awaitable[None]]]


class PipelineType:
    LIVE = "LIVE"
    VIDEO = "VIDEO"


class BluredCam:
    def __init__(
        self,
        mode: str = PipelineType.LIVE,
        video_path: Union[int, str] = 0,
        on_tags_detected: Optional[TagsCallback] = None,
    ):
        self.mode = mode
        self.video_path = video_path
        self.on_tags_detected = on_tags_detected

        self.cap: Optional[cv2.VideoCapture] = None
        self.out: Optional[cv2.VideoWriter] = None
        self.fps: float = 30.0
        self.width: int = 0
        self.height: int = 0

        self.corners = None
        self.last_gray_scaled = None
        self.corner_id_map: Dict[int, int] = {}
        self.detected_tags: TagsMap = {}
        self.latest_frame: Optional[np.ndarray] = None
        self._task: Optional[asyncio.Task] = None

        self.lk_params = dict(
            winSize=(21, 21),
            maxLevel=3,
            criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01),
        )
        self._normalize_corners = np.array(
            [
                [0.0, 0.0],
                [1.0, 0.0],
                [1.0, 1.0],
                [0.0, 1.0],
            ],
            dtype=np.float32,
        )

        self._setup_apriltag()

    def _setup_apriltag(self):
        _aruco_dict = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_APRILTAG_36h11)
        parameters = cv2.aruco.DetectorParameters()
        parameters.minMarkerPerimeterRate = 0.008
        parameters.adaptiveThreshWinSizeMin = 3
        parameters.adaptiveThreshWinSizeMax = 23
        parameters.adaptiveThreshWinSizeStep = 4
        parameters.cornerRefinementMethod = cv2.aruco.CORNER_REFINE_SUBPIX
        self.detector = cv2.aruco.ArucoDetector(_aruco_dict, parameters)

    def _is_table_active(self, possible_corners=None, min_area: float = 5000.0) -> bool:
        if possible_corners is None:
            possible_corners = self.corners
        if possible_corners is None:
            return False

        alan = cv2.contourArea(possible_corners.reshape(-1, 1, 2).astype(np.float32))
        return alan > min_area

    def _align_corners(self, corners):
        pts = np.array(corners, dtype=np.float32)
        sirali = np.zeros((4, 2), dtype=np.float32)
        toplam = pts.sum(axis=1)
        fark = np.diff(pts, axis=1)

        sirali[0] = pts[np.argmin(toplam)]
        sirali[2] = pts[np.argmax(toplam)]
        sirali[1] = pts[np.argmin(fark)]
        sirali[3] = pts[np.argmax(fark)]
        return sirali

    def _load_video(self):
        self.cap = cv2.VideoCapture(self.video_path)
        if not self.cap.isOpened():
            raise RuntimeError(f"baslatilamadi: {self.video_path}")
        self.fps = self.cap.get(cv2.CAP_PROP_FPS) or 30.0
        self.width = int(self.cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        self.height = int(self.cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    def save_video(self, save_path: str):
        if self.mode != PipelineType.VIDEO:
            print("canli modda kayit yapilamaz.")
            return

        fourcc = cv2.VideoWriter_fourcc(*"mp4v")
        self.out = cv2.VideoWriter(save_path, fourcc, self.fps, (self.width, self.height))

    def _process_frame(self):
        if self.cap is None or not self.cap.isOpened():
            return None, {}

        ret, frame = self.cap.read()
        if not ret:
            return None, {}

        current_gray_scaled = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        corners, ids, _ = self.detector.detectMarkers(current_gray_scaled)

        found_markers = {}
        if ids is not None:
            ids = ids.flatten()
            for corner, tag_id in zip(corners, ids):
                pts = corner[0]
                mx = float(np.mean(pts[:, 0]))
                my = float(np.mean(pts[:, 1]))
                found_markers[int(tag_id)] = (mx, my, pts)

        if CORNER_IDS.issubset(found_markers.keys()):
            corner_points = [
                (found_markers[k_id][0], found_markers[k_id][1])
                for k_id in CORNER_IDS
            ]
            self.corners = self._align_corners(corner_points)

            for k_id in CORNER_IDS:
                kx, ky = found_markers[k_id][0], found_markers[k_id][1]
                mesafeler = np.linalg.norm(self.corners - np.array([kx, ky]), axis=1)
                self.corner_id_map[k_id] = int(np.argmin(mesafeler))

        elif self.corners is not None and self.last_gray_scaled is not None:
            new_points, status, _ = cv2.calcOpticalFlowPyrLK(
                self.last_gray_scaled,
                current_gray_scaled,
                self.corners.reshape(-1, 1, 2),
                None,
                **self.lk_params,
            )

            possible_corners = self.corners.copy()
            if new_points is not None:
                for i in range(4):
                    if status[i][0] == 1:
                        possible_corners[i] = new_points[i][0]

            for c_id, corner_idx in self.corner_id_map.items():
                if c_id in found_markers:
                    possible_corners[corner_idx] = [
                        found_markers[c_id][0],
                        found_markers[c_id][1],
                    ]

            if self._is_table_active(possible_corners):
                self.corners = possible_corners

        detected_tags: TagsMap = {}
        if self.corners is not None:
            H = cv2.getPerspectiveTransform(self.corners, self._normalize_corners)

            cv2.polylines(frame, [self.corners.astype(int)], True, (0, 0, 0), 6)
            for pt in self.corners:
                cv2.circle(frame, (int(pt[0]), int(pt[1])), 7, (0, 0, 0), -1)

            for tag_id, (px, py, pts) in found_markers.items():
                if tag_id not in CORNER_IDS:
                    nokta = np.array([[[px, py]]], dtype=np.float32)
                    nx, ny = cv2.perspectiveTransform(nokta, H)[0][0]

                    if (-0.05 <= nx <= 1.05) and (-0.05 <= ny <= 1.05):
                        nx_temiz = float(np.clip(nx, 0.0, 1.0))
                        ny_temiz = float(np.clip(ny, 0.0, 1.0))
                        detected_tags[tag_id] = (nx_temiz, ny_temiz)

                        cv2.polylines(frame, [pts.astype(int)], True, (0, 255, 0), 2)
                        cv2.putText(
                            frame,
                            f"ID:{tag_id} ({nx_temiz:.2f}, {ny_temiz:.2f})",
                            (int(px) - 70, int(py) + 28),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.6,
                            (0, 255, 0),
                            2,
                        )

        self.detected_tags = detected_tags
        self.last_gray_scaled = current_gray_scaled.copy()

        if self.out is not None:
            self.out.write(frame)

        return frame, detected_tags

    async def start(self):
        if self._task is not None and not self._task.done():
            return
        await asyncio.to_thread(self._load_video)
        self._task = asyncio.create_task(self._capture_loop())
        print(f"BluredCam baslatildi ({self.mode}: {self.video_path})")

    async def _capture_loop(self):
        frame_delay = 0.01 if self.mode == PipelineType.LIVE else (1.0 / self.fps)
        try:
            while self.cap is not None and self.cap.isOpened():
                frame, tags = await asyncio.to_thread(self._process_frame)
                if frame is None:
                    break

                self.latest_frame = frame

                if self.on_tags_detected and tags:
                    result = self.on_tags_detected(tags)
                    if asyncio.iscoroutine(result):
                        await result

                await asyncio.sleep(frame_delay)
        except asyncio.CancelledError:
            pass
        finally:
            self.release()

    @staticmethod
    def _encode_jpeg(frame: np.ndarray) -> Optional[bytes]:
        ok, buffer = cv2.imencode(".jpg", frame)
        if not ok:
            return None
        return buffer.tobytes()

    async def frame_generator(self):
        delay = 1.0 / (self.fps or 30.0)
        while True:
            frame = self.latest_frame
            if frame is not None:
                jpg_bytes = await asyncio.to_thread(self._encode_jpeg, frame)
                if jpg_bytes is not None:
                    yield (
                        b"--frame\r\n"
                        b"Content-Type: image/jpeg\r\n\r\n" + jpg_bytes + b"\r\n"
                    )
            await asyncio.sleep(delay)

    async def stop(self):
        if self._task and not self._task.done():
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
        self.release()

    def release(self):
        if self.cap is not None:
            self.cap.release()
            self.cap = None
        if self.out is not None:
            self.out.release()
            self.out = None
