import os
from pathlib import Path
from dotenv import load_dotenv

SERVER_ROOT = Path(__file__).resolve().parents[2]
load_dotenv(SERVER_ROOT / '.env')
COOKIE = 'vicky_admin_session'
APP_ORIGIN = os.getenv('APP_ORIGIN', 'http://localhost:5174').rstrip('/')
SECURE_COOKIES = os.getenv('ENVIRONMENT') == 'production'
STOREFRONT_URL = os.getenv('STOREFRONT_URL', 'http://localhost:5173')
