#!/usr/bin/env python3
"""Feltöltés privát Supabase Storage-ba. Csak Python standard library kell."""
import argparse
import getpass
import json
import re
import sys
import time
from pathlib import Path
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError, URLError

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--materials', type=Path, default=Path('private-materials'),
                        help='A kibontott private-materials könyvtár')
    args = parser.parse_args()
    root = args.materials.resolve()
    data_path = root/'study-data.json'
    if not data_path.is_file():
        sys.exit('Hiányzik: study-data.json. Ellenőrizd a --materials útvonalat.')
    try:
        data = json.loads(data_path.read_text(encoding='utf-8'))
    except Exception:
        sys.exit('Érvénytelen study-data.json.')
    expected = {f'{p}{i}' for p in 'ek' for i in range(1,11)}
    if data.get('version') != 1 or {t['id'] for t in data['topics']} != expected:
        sys.exit('A tananyag nem a 20 tételes teljes csomag.')
    images = sorted((root/'notes').glob('*.webp'))
    if len(images) != 287 or any(not re.fullmatch(r'(?:eh|kh|e|k|o)\d+\.webp', p.name) for p in images):
        sys.exit('A csomagban pontosan 287 szabályosan elnevezett jegyzetképnek kell lennie.')
    url = input('Supabase Project URL (https://...supabase.co): ').strip().rstrip('/')
    if not re.fullmatch(r'https://[a-z0-9]+\.supabase\.co', url):
        sys.exit('Csak a saját hosted Supabase projekt URL-je használható.')
    print('A helyi feltöltéshez a Project Settings / API Keys alatt található SECRET kulcs kell.')
    print('Ez nem kerül fájlba, a GitHubra vagy a képernyőre. Használat után szükség esetén forgasd.')
    key = getpass.getpass('sb_secret_...: ').strip()
    if not key.startswith('sb_secret_'):
        sys.exit('A feltöltéshez az új sb_secret_... formátumú szerveroldali kulcs szükséges.')
    opener = build_opener(NoRedirect)
    files = [(f'notes/{p.name}', p, 'image/webp') for p in images]
    files.append(('study-data.json', data_path, 'application/json'))
    for i, (name, path, mime) in enumerate(files, 1):
        for attempt in range(5):
            try:
                req = Request(f'{url}/storage/v1/object/study-materials/{name}',
                              data=path.read_bytes(), method='POST',
                              headers={'apikey':key,'Content-Type':mime,'x-upsert':'true',
                                       'Cache-Control':'no-store'})
                with opener.open(req, timeout=60) as res:
                    if not 200 <= res.status < 300:
                        raise RuntimeError(f'HTTP {res.status}')
                print(f'[{i}/{len(files)}] {name}', flush=True)
                break
            except HTTPError as exc:
                if exc.code in (429, 500, 502, 503, 504) and attempt < 4:
                    time.sleep(2**attempt)
                    continue
                sys.exit(f'Feltöltés megállt: {name}, HTTP {exc.code}. Ellenőrizd a projektet, a privát bucketet és a secret kulcsot, vagy használd a Dashboard feltöltését. Újrafuttatható.')
            except (URLError, TimeoutError, OSError):
                if attempt < 4:
                    time.sleep(2**attempt)
                    continue
                sys.exit(f'Hálózati hiba: {name}. A feltöltés újrafuttatható.')
    print('Kész: 287 kép + 1 JSON. Ellenőrizd, hogy a study-materials bucket PRIVATE maradt.')

if __name__ == '__main__':
    main()
