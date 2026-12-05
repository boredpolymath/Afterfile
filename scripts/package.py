from pathlib import Path
import hashlib
import zipfile
import shutil

root = Path(__file__).resolve().parents[1]
version = (root / 'VERSION').read_text().strip()
destination = root / 'dist'
destination.mkdir(exist_ok=True)
archive = destination / f'afterfile-{version}.zip'
files = sorted(path for path in root.iterdir() if path.is_file() and (path.suffix in {'.html','.css','.js','.svg','.png','.webmanifest','.md'} or path.name in {'VERSION','LICENSE','policies.json'}) and path.name != 'playwright.config.mjs')
required = {'index.html','app.js','backup-crypto.js','styles.css','catalog.js','policies.json','sw.js',
            'manifest.webmanifest','afterfile.svg','favicon.png','apple-touch-icon.png','icon-192.png','icon-512.png','PRIVACY.md','INSTALL.md'}
assert required.issubset({path.name for path in files}), 'Release package is missing required app files'
site = destination / 'site'
if site.exists():
    shutil.rmtree(site)
site.mkdir()
files.extend(sorted((root / 'docs').glob('*.png')))
for path in files:
    target = site / path.relative_to(root)
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(path, target)
(site / '.nojekyll').touch()
with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED) as bundle:
    for path in files:
        info = zipfile.ZipInfo(f'afterfile-{version}/{path.relative_to(root)}', (2026, 11, 30, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        bundle.writestr(info, path.read_bytes())
checksum = hashlib.sha256(archive.read_bytes()).hexdigest()
archive.with_suffix('.zip.sha256').write_text(f'{checksum}  {archive.name}\n')
print(archive)
