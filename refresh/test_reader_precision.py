import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from run import Reader


def _col(index):
    result = ''
    index += 1
    while index:
        index, rem = divmod(index - 1, 26)
        result = chr(65 + rem) + result
    return result


def test_numeric_columns_use_raw_values_and_keep_article_formatted():
    headers = [''] * 50
    headers[3] = 'Артикул'
    numeric = {
        24: 'Количество 1С',
        25: 'Остаток 1С, г',
        26: 'Остаток гр',
        27: 'ВЕС',
        28: 'ПРЦ, ₽',
    }
    for index, name in numeric.items():
        headers[index] = name
    formatted = {3: '00123-РА', 24: '1', 25: '1,2346', 26: '1,2346', 27: '1,2346', 28: '1 234,56 ₽'}
    raw = {24: 1, 25: 1.23456, 26: 1.23456, 27: 1.23456, 28: 1234.56}
    calls = []
    reader = Reader.__new__(Reader)

    def get(url, params=None):
        calls.append((url, params))
        if '/spreadsheets/' in url and '/values:batchGet' not in url and '/values/' not in url:
            return {'sheets': [{'properties': {'title': 'Исходники', 'gridProperties': {'rowCount': 2, 'columnCount': len(headers)}}}]}
        if '/values/' in url:
            return {'values': [headers]}
        options = dict(params or [])
        ranges = [v for k, v in (params or []) if k == 'ranges']
        result = []
        for cell_range in ranges:
            letter = cell_range.split('!')[1].split(':')[0][:-1]
            index = 0
            for ch in letter:
                index = index * 26 + ord(ch) - 64
            index -= 1
            value = raw[index] if options['valueRenderOption'] == 'UNFORMATTED_VALUE' else formatted.get(index, '')
            result.append({'values': [[value]]})
        return {'valueRanges': result}

    reader.get = get
    rows = reader.rows('spreadsheet', 'Исходники', allowed=set(headers), required={'Артикул'})

    assert rows[1][3] == '00123-РА'
    for index, value in raw.items():
        assert rows[1][index] == value
    raw_calls = [params for url, params in calls if '/values:batchGet' in url and dict(params or []).get('valueRenderOption') == 'UNFORMATTED_VALUE']
    raw_ranges = [value for params in raw_calls for key, value in params if key == 'ranges']
    assert raw_ranges == [f"'Исходники'!{_col(index)}2:{_col(index)}2" for index in numeric]

import unittest
class ReleaseChecks(unittest.TestCase):
    def test_release_contract(self):
        test_numeric_columns_use_raw_values_and_keep_article_formatted()


