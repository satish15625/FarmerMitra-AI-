from fastapi import APIRouter

from app.api.routes import auth, farmers, farms

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(farmers.router)
api_router.include_router(farms.router)
