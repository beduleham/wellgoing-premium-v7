"""Check translated text, language routes, assets, and JavaScript syntax."""
import re
import subprocess
from pathlib import Path
from urllib.parse import urlsplit, unquote
from lxml import html
ROOT=Path(__file__).resolve().parents[2]
failures=[]
for page in sorted((ROOT/'en').glob('*.html')):
    doc=html.parse(str(page));root=doc.getroot()
    assert root.get('lang')=='en',page
    assert doc.xpath('//a[@data-language="en"][@aria-current="true"]'),page
    assert not doc.xpath('//a[@data-language="ko"][@aria-current]'),page
    for el in root.iter():
        if not isinstance(el.tag,str):continue
        if el.tag not in ('script','style') and re.search('[가-힣]',(el.text or '')+(el.tail or '')):failures.append((page.name,'Untranslated text',el.text))
        for attr,value in el.attrib.items():
            if re.search('[가-힣]',value) and not(attr=='aria-label' and el.get('data-language')=='ko'):failures.append((page.name,attr,value))
        refs=[el.get(a) for a in ['src','href','poster','data-gallery-image'] if el.get(a)]
        for attr in ['srcset','data-gallery-srcset']:
            refs.extend(s.strip().split()[0] for s in el.get(attr,'').split(',') if s.strip())
        for ref in refs:
            url=urlsplit(ref)
            if url.scheme or url.netloc or not url.path:continue
            target=(ROOT/url.path.lstrip('/')) if url.path.startswith('/') else (page.parent/url.path)
            if target.is_dir():target=target/'index.html'
            if not target.exists():failures.append((page.name,'Missing resource',str(target)))
            elif url.fragment and target.suffix=='.html':
                targetdoc=html.parse(str(target))
                if not targetdoc.xpath('//*[@id=$id]',id=unquote(url.fragment)):failures.append((page.name,'Missing fragment',ref))
    for lang in ['ko','en','x-default']:
        if len(doc.xpath('//link[@rel="alternate"][@hreflang=$lang]',lang=lang))!=1:failures.append((page.name,'Alternate link',lang))
for script in list((ROOT/'en').glob('*.js'))+[ROOT/'language.js']:
    subprocess.run(['node','--check',str(script)],check=True,capture_output=True)
if failures:raise SystemExit('\n'.join(map(str,failures)))
print('PASS: 11 English pages; translations, local links/assets, same-page language links, metadata and JavaScript syntax.')
