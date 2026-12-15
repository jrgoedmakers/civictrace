import unittest, json
from unittest.mock import patch
from pathlib import Path
from update import discover, refresh
from house import parse

class ImportTests(unittest.TestCase):
    def test_duplicates_and_year(self):
        self.assertEqual(discover('href="/Votes/20271?" href="/Votes/2026357" href="/Votes/20271"'),[(2027,1),(2026,357)])
        with self.assertRaises(ValueError):
            discover('no data')
    def test_invalid_totals(self):
        data=Path('sources/190.xml').read_bytes().replace(b'<vote>No</vote>',b'<vote>Aye</vote>',1)
        with self.assertRaisesRegex(ValueError,'tally'):
            parse(190,2025,data)
    def test_stale(self):
        original=Path('recent.json').read_bytes()
        with patch('update.fetch',return_value=b'href="/Votes/20251"'),self.assertRaisesRegex(ValueError,'Stale'):
            refresh()
        self.assertEqual(original,Path('recent.json').read_bytes())
    def test_snapshot(self):
        votes=json.loads(Path('recent.json').read_text())['votes']
        self.assertEqual(len(set(v['key'] for v in votes)),10)
        for v in votes:
            self.assertEqual(sum(v['counts']),len(v['members']))
if __name__=='__main__':
    unittest.main()
