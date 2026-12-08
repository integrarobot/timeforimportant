"""Run the reusable annual-review audit invariants in website CI."""
import importlib.util
from pathlib import Path

def load_tests(loader, tests, pattern):
    path = Path(__file__).resolve().parents[1] / 'agents/performance-reviews/tests/test_audit_case.py'
    spec = importlib.util.spec_from_file_location('annual_review_package_tests', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return loader.loadTestsFromModule(module)
