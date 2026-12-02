"""Sync shared site chrome; run before _build/i18n/generate.py. Requires lxml."""
from pathlib import Path
from lxml import html
ROOT=Path(__file__).resolve().parents[2]
for page in ROOT.glob('*.html'):
    doc=html.document_fromstring(page.read_text())
    body=doc.find('body')
    for el in body.xpath('./header|./footer'):body.remove(el)
    header=html.fragment_fromstring((ROOT/'_build/layout/header.html').read_text())
    current={'body-shield.html':'products','dent-shield.html':'products','credentials.html':'products','partnership.html':'brand'}.get(page.name,page.stem)
    for link in header.xpath('.//a[@data-nav=$current]',current=current):link.set('aria-current','page')
    body.insert(0,header)
    body.append(html.fragment_fromstring((ROOT/'_build/layout/footer.html').read_text()))
    page.write_text('<!DOCTYPE html>\n'+html.tostring(doc,encoding='unicode',method='html')+'\n')
print('Synced shared header and footer.')
