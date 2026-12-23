"""Compatibility entry point. New code can use python -m rag.build."""
import sys
from pathlib import Path

if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    from rag.build import main
    main()
