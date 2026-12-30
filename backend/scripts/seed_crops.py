"""Idempotently seed the initial bilingual crop catalogue."""

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.user import Crop

CROPS = [
    ("Wheat", "गेहूँ", "cereal"),
    ("Rice", "धान", "cereal"),
    ("Maize", "मक्का", "cereal"),
    ("Mustard", "सरसों", "oilseed"),
    ("Potato", "आलू", "vegetable"),
    ("Tomato", "टमाटर", "vegetable"),
    ("Chickpea", "चना", "pulse"),
    ("Lentil", "मसूर", "pulse"),
    ("Sugarcane", "गन्ना", "cash_crop"),
    ("Cotton", "कपास", "cash_crop"),
]


def seed() -> None:
    with SessionLocal() as db:
        for name, name_hi, category in CROPS:
            crop = db.scalar(select(Crop).where(Crop.name == name))
            if crop is None:
                db.add(Crop(name=name, name_hi=name_hi, category=category))
            else:
                crop.name_hi = name_hi
                crop.category = category
        db.commit()


if __name__ == "__main__":
    seed()
