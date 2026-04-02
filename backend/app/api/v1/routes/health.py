from fastapi import APIRouter
from sqlalchemy import text

from app.db.session import engine

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "smart-servings-backend"
    }


@router.get("/db-check")
def db_check():
    with engine.connect() as conn:
        result = conn.execute(text("select version()"))
        version = result.scalar()

    return {
        "status": "ok",
        "database": "connected",
        "postgres_version": version,
    }