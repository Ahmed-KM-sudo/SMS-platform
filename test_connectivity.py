import os
from sqlalchemy import create_engine, text
import socket

def check_port(host, port):
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    result = sock.connect_ex((host, port))
    sock.close()
    return result == 0

print("Checking connectivity...")
port = 5433
hosts = ["localhost", "127.0.0.1", "::1"]

for host in hosts:
    is_open = check_port(host, port)
    print(f"Port {port} on {host} open? {is_open}")

print("\nTrying SQLAlchemy connections:")
urls = [
    f"postgresql://postgres:Kxsd2882@localhost:{port}/sms_platform_db",
    f"postgresql://postgres:Kxsd2882@127.0.0.1:{port}/sms_platform_db"
]

for url in urls:
    print(f"\nTrying {url}...")
    try:
        engine = create_engine(url)
        with engine.connect() as connection:
            result = connection.execute(text("SELECT 1"))
            print("  SUCCESS!")
    except Exception as e:
        print(f"  FAILED: {e}")
