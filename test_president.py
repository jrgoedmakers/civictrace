import json,unittest,io,zipfile
from pathlib import Path
from president import extract

class FEC(unittest.TestCase):
    def test_selection(self):
        buf=io.BytesIO()
        with zipfile.ZipFile(buf,'w') as archive:
            archive.writestr('cn.txt','\n'.join(f'P0000000{i}|NAME|DEM|{year}||{office}|||{status}||PRIVATE'
                for i,(year,office,status) in enumerate([(2028,'P','C'),(2028,'P','N'),(2024,'P','C'),(2028,'H','C'),(2028,'P','F')])))
        rows=extract(buf.getvalue(),2028)
        self.assertEqual(len(rows),2)
        self.assertNotIn('PRIVATE',str(rows))
    def test_data(self):
        data=json.loads(Path('presidents.json').read_text())
        for year in ['2024','2028']:
            rows=data[year]['rows']
            self.assertTrue(rows)
            self.assertEqual(len(rows),len({r['id'] for r in rows}))
            for r in rows:
                self.assertEqual(set(r),{'id','name','party','status'})
                self.assertIn(r['status'],('C','F'))
                self.assertRegex(r['id'],'^P[A-Z0-9]{8}$')
if __name__=='__main__':
    unittest.main()
