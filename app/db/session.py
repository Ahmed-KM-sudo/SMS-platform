from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

print(f"DEBUG: STARTING ENGINE WITH URL: {settings.DATABASE_URL}")
with open("db_debug.txt", "w") as f:
    f.write(f"DEBUG: STARTING ENGINE WITH URL: {settings.DATABASE_URL}\n")
    
if "localhost" in settings.DATABASE_URL:
    print("DEBUG: Replacing localhost with 127.0.0.1 for IPv4 usage")
    with open("db_debug.txt", "a") as f:
        f.write("DEBUG: Replacing localhost with 127.0.0.1 for IPv4 usage\n")
    settings.DATABASE_URL = settings.DATABASE_URL.replace("localhost", "127.0.0.1")

engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
