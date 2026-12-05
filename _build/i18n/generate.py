"""Build English static pages from Korean originals. Requires Python 3 + lxml."""
import json
import re
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
from lxml import html, etree

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
COPY = json.loads((HERE / 'en.json').read_text())
JS_COPY = json.loads((HERE / 'js-en.json').read_text())
ORIGIN = 'https://wellgoing.kr'
PAGES = sorted(p.name for p in ROOT.glob('*.html'))
# These scripts choose their own locale and are shared, not rewritten as JS literals.
SHARED_SCRIPTS = ['inquiry.js']
SCRIPTS = ['content.js', 'content-bridge.js', 'script.js', 'usability-v8.js', 'social-share.js', 'polish-v6.js', 'published-overrides.js']
KOREAN = re.compile('[가-힣]')
LITERAL = re.compile(r'''(['"])((?:\\.|(?!\1)[^\\])*?)\1''')
missing = set()

def translated(value):
    stripped = value.strip()
    if not KOREAN.search(stripped): return value
    if stripped not in COPY:
        missing.add(stripped)
        return value
    return value[:len(value)-len(value.lstrip())] + COPY[stripped] + value[len(value.rstrip()):]

def route(name, lang):
    return ('/en/' if lang == 'en' else '/') + ('' if name == 'index.html' else name)

def language_switch(name, mobile=False):
    where = 'mobile' if mobile else 'desktop'
    return ('<!-- language-switch:start --><div class="language-switch language-switch-' + where + '" role="group" aria-label="Language">'
        + '<a href="'+route(name,'ko')+'" lang="ko" hreflang="ko" data-language="ko" aria-label="한국어" aria-current="true">KR</a>'
        + '<span aria-hidden="true">|</span><a href="'+route(name,'en')+'" lang="en" hreflang="en" data-language="en" aria-label="English">EN</a>'
        + '</div><!-- language-switch:end -->')

def mailto(url):
    parts=urlsplit(url)
    if parts.scheme!='mailto':return url
    labels={'AI 케어 협력':'AI care collaboration','웰고잉':'WELLGOING','덴트쉴드 문의':'Dent Shield inquiry','제품 문의':'Product inquiry','기관 공급 문의':'Institutional supply inquiry','AI 케어 문의':'AI care inquiry','해외 제휴 문의':'International partnership inquiry','사업 제휴 문의':'Business partnership inquiry','해외 유통 문의':'International distribution inquiry'}
    pairs=[]
    for key,value in parse_qsl(parts.query, keep_blank_values=True):
        for ko,en in sorted(labels.items(),key=lambda p:-len(p[0])):value=value.replace(ko,en)
        if KOREAN.search(value):missing.add('MAILTO: '+value)
        pairs.append((key,value))
    return urlunsplit((parts.scheme,parts.netloc,parts.path,urlencode(pairs),parts.fragment))

def local_url(value):
    if value.startswith('mailto:'):return mailto(value)
    if value.startswith(('#','data:','http:','https:','//','tel:')):return value
    parts=urlsplit(value)
    path=parts.path.lstrip('/')
    # Localize original evidence files as well as their preview images.
    if path.startswith('assets/documents/client/'):
        path=path.replace('skin-ko', 'skin-en')
        for standard in ('9001', '14001', '45001'):
            path=path.replace('iso-'+standard+'-ko', 'iso-'+standard+'-en')
    if path.startswith('en/'):return value
    if path in PAGES or path=='':path=route(path or 'index.html','en')
    elif path in SHARED_SCRIPTS:path='/'+path
    elif path in SCRIPTS:path='/en/'+path
    else:path='/'+path
    return urlunsplit(('', '', path, parts.query, parts.fragment))

(ROOT/'en').mkdir(exist_ok=True)
for name in PAGES:
    source=(ROOT/name).read_text()
    source=re.sub(r'<!-- language-switch:start -->.*?<!-- language-switch:end -->','',source,flags=re.S)
    source=re.sub(r'<!-- language-head:start -->.*?<!-- language-head:end -->\n?','',source,flags=re.S)
    links='<!-- language-head:start -->\n<link rel="stylesheet" href="/language.css">\n<script defer src="/language.js"></script>\n'
    for lang in ['ko','en','x-default']:
        links+='<link rel="alternate" hreflang="'+lang+'" href="'+ORIGIN+route(name,'ko' if lang=='x-default' else lang)+'">\n'
    links+='<!-- language-head:end -->\n'
    source=source.replace('</head>',links+'</head>')
    if 'class="header-actions"' in source:
        source=source.replace('<div class="header-actions">','<div class="header-actions">'+language_switch(name),1)
        source=re.sub(r'(<nav[^>]*id="mobileNav"[^>]*>)',lambda m:m[0]+language_switch(name,True),source,count=1)
    elif name=='privacy.html':
        source=source.replace('<a href="contact.html">',language_switch(name)+'<a href="contact.html">',1)
    else:
        source=source.replace('<main class="wrap">','<main class="wrap">'+language_switch(name),1)
    (ROOT/name).write_text(source)
    doc=html.document_fromstring(source)
    doc.set('lang','en')
    for el in doc.iter():
        if not isinstance(el.tag,str):continue
        if el.tag not in ('script','style') and el.text:el.text=translated(el.text)
        if el.tail:el.tail=translated(el.tail)
        for attr,value in list(el.attrib.items()):
            if attr in ('href','src','poster','data-gallery-image'):
                # Alternate language links remain absolute and unchanged.
                if el.get('data-language'):continue
                el.set(attr,local_url(value))
            elif attr in ('srcset','data-gallery-srcset'):
                el.set(attr,', '.join(local_url(item.strip().split()[0])+' '+' '.join(item.strip().split()[1:]) for item in value.split(',')))
            elif attr not in ('style',) and KOREAN.search(value):
                if el.get('data-language')=='ko' and attr=='aria-label':continue
                el.set(attr,translated(value))
        if el.get('data-language'):
            el.attrib.pop('aria-current',None)
            if el.get('data-language')=='en':el.set('aria-current','true')
        if el.tag=='link' and el.get('rel')=='canonical':el.set('href',ORIGIN+route(name,'en'))
        if el.tag=='meta' and el.get('property')=='og:url':el.set('content',ORIGIN+route(name,'en'))
        if el.tag=='meta' and el.get('property')=='og:locale':el.set('content','en_US')
    if name=='index.html':
        for signature in doc.xpath('//*[contains(concat(" ",normalize-space(@class)," ")," hero-signature ")]'):signature.text='Thoughtfully made. Seamlessly connected.'
        for selector,markup in [('#hero-title','Technology for people,<br><span>care for everyday life.</span>'),('#brand-title','Small challenges in care.<br>Thoughtful ways forward.')]:
            matches=doc.xpath('//*[@id="'+selector[1:]+'"]')
            if matches:
                el=matches[0]
                for child in list(el):el.remove(child)
                fragment=html.fragment_fromstring('<div>'+markup+'</div>');el.text=fragment.text
                for child in list(fragment):el.append(child)
    (ROOT/'en'/name).write_text('<!DOCTYPE html>\n'+html.tostring(doc,encoding='unicode',method='html')+'\n')

for name in SCRIPTS:
    source=(ROOT/name).read_text()
    def replace_literal(match):
        quote,value=match.groups()
        if value in JS_COPY:
            # The dictionary stores literal JS escapes such as backslash-n.
            en=JS_COPY[value].replace(quote,'\\'+quote)
            return quote+en+quote
        if KOREAN.search(value):missing.add('JS: '+value)
        if value.startswith('assets/'):return quote+'/'+value+quote
        if value.startswith('mailto:'):return quote+mailto(value)+quote
        return match[0]
    source=LITERAL.sub(replace_literal,source)
    if name=='usability-v8.js':source=source.replace("(img?.alt||'Product image '+(i+1))+' view'","'View '+(img?.alt||'product image '+(i+1))")
    (ROOT/'en'/name).write_text(source)
if missing:raise SystemExit('Missing translations:\n'+'\n'.join(sorted(missing)))
print(f'Generated {len(PAGES)} English pages and {len(SCRIPTS)} localized scripts.')
