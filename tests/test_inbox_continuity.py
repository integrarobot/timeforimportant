"""Run the same component cases that ship in the Inbox 0 package."""
from pathlib import Path
import runpy
_cases=runpy.run_path(str(Path(__file__).resolve().parents[1] / 'agents/inbox-zero/tests/test_components.py'))
ContinuityTests=_cases['ContinuityTests']
MeasurementTests=_cases['MeasurementTests']
