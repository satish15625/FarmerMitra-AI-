"""Seed the initial Indian crop catalogue. Safe to run on every deployment."""
from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.user import Crop

CROPS = [
    ("Wheat", "गेहूँ", "Cereal"),
    ("Rice", "धान", "Cereal"),
    ("Maize", "मक्का", "Cereal"),
    ("Mustard", "सरसों", "Oilseed"),
    ("Chickpea", "चना", "Pulse"),
    ("Pigeon Pea", "अरहर", "Pulse"),
    ("Lentil", "मसूर", "Pulse"),
    ("Pearl Millet", "बाजरा", "Millet"),
    ("Sorghum", "ज्वार", "Millet"),
    ("Barley", "जौ", "Cereal"),
    ("Sugarcane", "गन्ना", "Cash crop"),
    ("Cotton", "कपास", "Cash crop"),
    ("Potato", "आलू", "Vegetable"),
    ("Tomato", "टमाटर", "Vegetable"),
    ("Onion", "प्याज", "Vegetable"),
    ("Soybean", "सोयाबीन", "Oilseed"),
    ("Groundnut", "मूंगफली", "Oilseed"),
    ("Green Pea", "मटर", "Vegetable"),
]

def main() -> None:
    with SessionLocal() as db:
        for name, name_hi, category in CROPS:
            crop = db.scalar(select(Crop).where(Crop.name == name))
            if crop is None:
                db.add(Crop(name=name, name_hi=name_hi, category=category))
            else:
                crop.name_hi = name_hi
                crop.category = category
        db.commit()
    print(f"Crop catalogue ready: {len(CROPS)} crops.")

if __name__ == "__main__":
    main()
