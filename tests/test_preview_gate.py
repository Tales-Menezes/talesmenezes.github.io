import unittest


class PreviewGateTest(unittest.TestCase):
    def test_deliberate_preview_gate_failure(self):
        self.fail("Deliberate failure to verify that validation blocks Azure preview upload.")
