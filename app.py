"""Serve the Taqdeer website and its trained price estimator."""

import argparse
import json
import logging
import math
from pathlib import Path
from wsgiref.simple_server import make_server

import joblib
import numpy as np
import pandas as pd


ROOT = Path(__file__).resolve().parent
WEB = ROOT / "web"
MODEL_DIR = ROOT / "egypt_model"
METADATA = json.loads((MODEL_DIR / "model_metadata.json").read_text(encoding="utf-8"))
LOCATIONS = json.loads((MODEL_DIR / "locations.json").read_text(encoding="utf-8"))
MODEL = joblib.load(MODEL_DIR / "sale_price_pipeline.joblib")
OPTIONS = {
    "property_type": METADATA["supported_types"],
    "completion_status": ["completed", "completed_primary", "off_plan", "off_plan_primary"],
    "payment_method": ["cash", "installments", "cash | installments"],
}
MIN_AREA, MAX_AREA = METADATA["supported_area_sqm"]
STATIC = {
    "/": (WEB / "index.html", "text/html; charset=utf-8"),
    "/assets/style.css": (WEB / "style.css", "text/css; charset=utf-8"),
    "/assets/app.js": (WEB / "app.js", "text/javascript; charset=utf-8"),
    "/assets/hero.webp": (WEB / "hero.webp", "image/webp"),
    "/assets/cairo-arabic.woff2": (WEB / "cairo-arabic.woff2", "font/woff2"),
    "/assets/cairo-latin.woff2": (WEB / "cairo-latin.woff2", "font/woff2"),
}


def number(value, minimum, maximum, label, *, integer=False, optional=False):
    if value in (None, "") and optional:
        return np.nan
    if type(value) not in (int, float) or not minimum <= value <= maximum:
        raise ValueError(label)
    if integer and value != int(value):
        raise ValueError(label)
    return float(value)


def category(payload, field, options, *, optional=False):
    value = payload.get(field)
    if value in (None, "") and optional:
        return ""
    if not isinstance(value, str) or value not in options:
        raise ValueError("راجع اختيارات نوع العقار والموقع وحالة الوحدة وطريقة الدفع.")
    return value


def estimate(payload):
    if not isinstance(payload, dict):
        raise ValueError("أدخل مواصفات العقار أولًا.")

    city = category(payload, "city", LOCATIONS)
    town = category(payload, "town", LOCATIONS[city])
    districts = LOCATIONS[city][town]
    district = category(payload, "district", districts, optional=True)
    subdistrict = category(payload, "subdistrict", districts.get(district, []) if district else [], optional=True)
    area = number(payload.get("area_value"), MIN_AREA, MAX_AREA, "المساحة لازم تكون بين ١٠ و٣٬٠٠٠ متر مربع.")
    room_error = "اختار عدد صحيح من صفر إلى ٧ للغرف والحمامات، أو سيبه غير محدد."
    fields = {
        "city": city,
        "town": town,
        "district": district or np.nan,
        "subdistrict": subdistrict or np.nan,
        "area_value": area,
        "bedrooms": number(payload.get("bedrooms"), 0, 7, room_error, integer=True, optional=True),
        "bathrooms": number(payload.get("bathrooms"), 0, 7, room_error, integer=True, optional=True),
    }
    for field, options in OPTIONS.items():
        fields[field] = category(payload, field, options, optional=field != "property_type") or np.nan

    features = pd.DataFrame([fields], columns=METADATA["input_order"])
    prediction = float(MODEL.predict(features)[0])
    if not math.isfinite(prediction) or prediction <= 0:
        raise RuntimeError("Model returned an invalid price")
    return {"price_egp": round(prediction), "price_per_sqm_egp": round(prediction / area)}


def response(start_response, status, body, content_type):
    start_response(status, [
        ("Content-Type", content_type),
        ("Content-Length", str(len(body))),
        ("X-Content-Type-Options", "nosniff"),
    ])
    return [body]


def json_response(start_response, status, payload):
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    return response(start_response, status, body, "application/json; charset=utf-8")


def application(environ, start_response):
    path = environ["PATH_INFO"]
    method = environ["REQUEST_METHOD"]
    if method == "GET" and path in STATIC:
        file, content_type = STATIC[path]
        if file.is_file():
            return response(start_response, "200 OK", file.read_bytes(), content_type)
    if method == "GET" and path == "/api/options":
        return json_response(start_response, "200 OK", {"locations": LOCATIONS, **OPTIONS})
    if method == "POST" and path == "/api/estimate":
        try:
            length = int(environ.get("CONTENT_LENGTH") or 0)
            if not 0 < length <= 4096:
                raise ValueError("البيانات المرسلة مش صالحة.")
            payload = json.loads(environ["wsgi.input"].read(length))
        except (ValueError, UnicodeError):
            return json_response(start_response, "400 Bad Request", {"error": "البيانات المرسلة مش صالحة."})
        try:
            return json_response(start_response, "200 OK", estimate(payload))
        except ValueError as error:
            return json_response(start_response, "400 Bad Request", {"error": str(error)})
        except Exception:
            logging.exception("Price estimation failed")
            return json_response(start_response, "500 Internal Server Error", {"error": "تعذّر حساب السعر. جرّب مرة تانية."})
    return json_response(start_response, "404 Not Found", {"error": "الصفحة مش موجودة."})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    with make_server("127.0.0.1", args.port, application) as server:
        print(f"Taqdeer is ready at http://127.0.0.1:{args.port}", flush=True)
        server.serve_forever()
