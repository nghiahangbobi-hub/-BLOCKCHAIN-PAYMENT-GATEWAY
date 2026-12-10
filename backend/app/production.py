"""Serve the built GameVault application and API on the configured loopback origin."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
import uvicorn

from .check_production import validate_configuration
from .gateway import PaymentConfigurationError
from .main import app


def main():
    dist = Path(__file__).resolve().parents[2] / "frontend" / "dist"
    if not (dist / "index.html").is_file():
        raise SystemExit("Build the frontend with npm run build before starting GameVault.")
    try:
        port = validate_configuration(rpc=True)
    except (ValueError, OSError, PaymentConfigurationError) as error:
        raise SystemExit(str(error)) from error

    web = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    web.mount("/api", app)
    web.mount("/", StaticFiles(directory=dist, html=True), name="gamevault")
    uvicorn.run(web, host="127.0.0.1", port=port)


if __name__ == "__main__":
    main()
