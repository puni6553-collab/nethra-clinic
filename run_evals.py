"""Handout entry point: `python run_evals.py` (see evals/run_evals.py)."""

if __name__ != "__main__":
    raise SystemExit(
        "run_evals.py is a script - it is run directly, never imported.\n"
        "'python -m run_evals.py' does not work: Python reads that as package\n"
        "'run_evals' plus module 'py'.\n"
        "\n"
        "Run it instead:\n"
        "  python run_evals.py  (from the project root)\n"
    )

import sys

from evals.run_evals import main

if __name__ == "__main__":
    sys.exit(main())
