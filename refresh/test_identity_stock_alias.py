import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from catalog import article_identity


def test_confirmed_sokolov_suffix_maps_to_base_article():
    assert article_identity('9010339 №26 6', 'Соколов') == article_identity('9010339 №27 6', 'Соколов')

import unittest
class ReleaseChecks(unittest.TestCase):
    def test_release_contract(self):
        test_confirmed_sokolov_suffix_maps_to_base_article()


