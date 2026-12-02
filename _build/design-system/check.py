"""Validate shared design adoption, assets, ARIA references and AI routing."""
import json, re, subprocess
from pathlib import Path
from urllib.parse import urlsplit,unquote
from lxml import html
ROOT=Path(__file__).resolve().parents[2]
failures=[]
def require(ok,message):
    if not ok: failures.append(message)
data=json.loads((ROOT/'design-system/tokens.json').read_text())
expected='/* WELLGOING Design System '+data['version']+' — generated from tokens.json. */\n:root {\n'+''.join(f'  --wg-{k}: {v};\n' for k,v in data['tokens'].items())+'}\n'
require((ROOT/'design-system/tokens.css').read_text()==expected,'Generated tokens are stale')
pages=list(ROOT.glob('*.html'))+list((ROOT/'en').glob('*.html'))+list((ROOT/'design-system').rglob('*.html'))
ai_count=0
# Vercel trailingSlash=false serves /design-system without a final slash.
# Directory index pages must use absolute paths for sibling resources.
for el in html.parse(str(ROOT/'design-system/index.html')).getroot().iter():
    for attr in ['href','src']:
        value=el.get(attr,'')
        require(not value or value.startswith(('/', '#', 'https:', 'http:', 'mailto:')),f'Guide: relative URL breaks slashless route: {value}')
for page in pages:
    doc=html.parse(str(page)); ids=doc.xpath('//@id')
    require(len(ids)==len(set(ids)),f'{page.name}: duplicate IDs')
    require(len(doc.xpath('//h1'))==1,f'{page.name}: expected one h1')
    sheets=doc.xpath('//link[@rel="stylesheet"]/@href')
    require(any(s.endswith('tokens.css') for s in sheets),f'{page.name}: missing tokens')
    require(any(s.endswith('components.css') for s in sheets),f'{page.name}: missing components')
    for old in ['styles.css','inner.css','polish.css','finish.css','usability-v8.css']:
        require(not any(s.split('/')[-1]==old for s in sheets),f'{page.name}: legacy style {old}')
    for el in doc.getroot().iter():
        if not isinstance(el.tag,str): continue
        for attr in ['aria-controls','aria-labelledby','aria-describedby']:
            for ref in el.get(attr,'').split(): require(ref in ids,f'{page.name}: missing ARIA target {ref}')
        refs=[el.get(a) for a in ['src','href','poster','data-gallery-image'] if el.get(a)]
        for attr in ['srcset','data-gallery-srcset']:refs.extend(s.strip().split()[0] for s in el.get(attr,'').split(',') if s.strip())
        for ref in refs:
            url=urlsplit(ref)
            if url.scheme or url.netloc or not url.path:continue
            target=ROOT/url.path.lstrip('/') if url.path.startswith('/') else page.parent/url.path
            if target.is_dir():target=target/'index.html'
            require(target.exists(),f'{page.name}: missing resource {ref}')
            if target.exists() and url.fragment and target.suffix=='.html':
                require(html.parse(str(target)).xpath('//*[@id=$id]',id=unquote(url.fragment)),f'{page.name}: missing fragment {ref}')
        if el.tag=='a' and el.get('href')=='https://app.wellgoing.kr/':
            ai_count+=1;require(el.get('target')=='_blank',f'{page.name}: AI must open a new tab');require({'noopener','noreferrer'}.issubset(set(el.get('rel','').split())),f'{page.name}: missing safe external link rel')
    if page.parent in (ROOT,ROOT/'en'):
        require(doc.xpath('//header//a[@href="https://app.wellgoing.kr/"]'),f'{page.name}: AI navigation missing')
for css in [ROOT/'website.css',ROOT/'design-system/components.css',ROOT/'design-system/guide.css']:
    for token in re.findall(r'var\(--wg-([\w-]+)\)',css.read_text()):require(token in data['tokens'],f'{css.name}: undefined {token}')
    for ref in re.findall(r'url\([\'"]?(/[^)\'\"]+)',css.read_text()):require((ROOT/ref.lstrip('/')).exists(),f'{css.name}: missing image {ref}')
for script in [ROOT/'design-system/components.js',ROOT/'script.js',ROOT/'usability-v8.js']:
    subprocess.run(['node','--check',str(script)],check=True,capture_output=True)
redirects=json.loads((ROOT/'vercel.json').read_text())['redirects']
for route in ['/ai-care','/ai-care.html','/en/ai-care','/en/ai-care.html']:
    require(any(r['source']==route and r['destination']=='https://app.wellgoing.kr/' for r in redirects),f'Missing redirect {route}')
if failures:raise SystemExit('\n'.join(failures))
print(f'PASS: {len(pages)} pages, shared tokens/styles, assets, IDs, ARIA references, {ai_count} AI links and redirects, JavaScript syntax.')
