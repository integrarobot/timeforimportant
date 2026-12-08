"""Run the reusable package journal invariants in website CI."""
import importlib.util
from pathlib import Path

def load_tests(loader, tests, pattern):
    path = Path(__file__).resolve().parents[1] / 'agents/taleb-decision-coach/tests/test_journal.py'
    spec = importlib.util.spec_from_file_location('taleb_package_journal_tests', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return loader.loadTestsFromModule(module)
