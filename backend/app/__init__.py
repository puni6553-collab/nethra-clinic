if __package__ in (None, ""):
    raise SystemExit(
        "backend\\app is a package, not a program - it cannot be run directly.\n"
        "\n"
        "Start the server from the backend\\ folder (one level up):\n"
        "  cd C:\\Users\\admin\\Downloads\\eye clinic\\backend\n"
        "  ..\\venv\\Scripts\\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000\n"
        "\n"
        "Or, from the project root, run the launcher:\n"
        "  .\\start.ps1\n"
        "\n"
        "Then open http://127.0.0.1:8000"
    )

from . import main as main
