"""Compile the shared WELLGOING tokens. Python standard library only."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
data = json.loads((ROOT / 'design-system/tokens.json').read_text())
css = '/* WELLGOING Design System ' + data['version'] + ' — generated from tokens.json. */\n:root {\n'
css += ''.join(f'  --wg-{name}: {value};\n' for name, value in data['tokens'].items())
css += '}\n'
(ROOT / 'design-system/tokens.css').write_text(css)
print('Built design-system/tokens.css (' + data['version'] + ')')
