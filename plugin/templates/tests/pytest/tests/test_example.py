"""Smoke test: shows that `python -m pytest` finds and runs the tests of this project.

One file per feature keeps each feature's test command short,
e.g. tests/test_f_01.py with the command `python -m pytest tests/test_f_01.py`.
"""


def test_the_test_runner_works():
    assert 1 + 1 == 2
