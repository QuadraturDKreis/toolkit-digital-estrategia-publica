#!/usr/bin/env python3
"""Empacote a distribuição editável do toolkit com seus materiais locais."""

import argparse
import io
import os
from pathlib import Path
import re
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DESTINATION = ROOT / 'public/download/codigo.zip'
SIZE_LIMIT = 25 * 1024 * 1024

SOURCE_DIRS = (
    'app', 'components', 'db', 'docs', 'drizzle', 'examples', 'hooks', 'lib',
    'public', 'scripts', 'tests', 'vendor', 'worker',
)
ROOT_FILES = {
    '.gitignore', 'cloudflare-env.d.ts', 'components.json', 'drizzle.config.ts',
    'eslint.config.mjs', 'next.config.ts', 'package.json', 'package-lock.json',
    'postcss.config.mjs', 'tsconfig.json', 'vite.config.ts',
}
SOURCE_FORMATS = {
    '.cjs', '.css', '.d.ts', '.html', '.js', '.json', '.jsx', '.license', '.md',
    '.mjs', '.mts', '.pdf', '.png', '.py', '.sh', '.sql', '.svg', '.ts', '.tsx',
    '.txt', '.mp3', '.webp', '.woff2', '.jpg', '.jpeg', '.ico', '.yml', '.yaml',
}
IGNORE_DIRS = {'__pycache__', 'node_modules', 'dist', 'build', 'coverage'}
TEXT_FORMATS = SOURCE_FORMATS - {'.mp3', '.pdf', '.png', '.webp', '.woff2', '.jpg', '.jpeg', '.ico'}
PROJECT_ID = re.compile(rb'appgprj_[a-fA-F0-9]{20,}')


def source_files():
    """Use only project source directories. Never traverse a runtime or credential store."""
    for file in ROOT.iterdir():
        if not file.is_file() or file.is_symlink():
            continue
        if file.name in ROOT_FILES or (not file.name.startswith('.') and file.suffix.lower() == '.md'):
            yield file
    for folder in SOURCE_DIRS:
        directory = ROOT / folder
        if not directory.is_dir() or directory.is_symlink():
            continue
        for parent, directories, names in os.walk(directory, followlinks=False):
            parent = Path(parent)
            directories[:] = [name for name in directories if not name.startswith('.') and name not in IGNORE_DIRS and not (parent / name).is_symlink()]
            for name in names:
                path = parent / name
                if name.startswith('.') or path.is_symlink() or path.suffix.lower() not in SOURCE_FORMATS:
                    continue
                if parent.is_relative_to(ROOT / 'public/download') and path.suffix.lower() != '.md':
                    continue
                yield path


def add_file(archive, name, data, mode=0o644):
    # Normalize metadata for reproducible archives across workspaces and build dates.
    entry = zipfile.ZipInfo(name, (2025, 11, 1, 0, 0, 0))
    entry.create_system = 3
    entry.external_attr = (0o100000 | mode) << 16
    archive.writestr(entry, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def package(stream):
    with zipfile.ZipFile(stream, 'w') as archive:
        # Local builds read this configuration. Only the storage binding is portable.
        add_file(archive, '.openai/hosting.json', b'{\n  "d1": "DB",\n  "r2": null\n}\n')
        for file in sorted(source_files()):
            name = file.relative_to(ROOT).as_posix()
            data = file.read_bytes()
            if file.suffix.lower() in TEXT_FORMATS:
                data = PROJECT_ID.sub(b'ID_DO_SEU_SITE', data)
            add_file(archive, name, data, 0o755 if file.stat().st_mode & 0o111 else 0o644)
        count = len(archive.infolist())
    size = stream.tell()
    if size >= SIZE_LIMIT:
        raise ValueError(f'O ZIP atingiu {size / 1048576:.2f} MiB. O limite por ativo é 25 MiB.')
    return count, size


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--estimate', action='store_true', help='Calcula o tamanho do ZIP em memória, sem criar arquivos.')
    args = parser.parse_args()
    if args.estimate:
        with io.BytesIO() as temporary:
            count, size = package(temporary)
        target = 'Estimativa'
    else:
        DESTINATION.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=DESTINATION.parent, prefix='.codigo-', suffix='.tmp', delete=False) as temporary:
            filename = Path(temporary.name)
        try:
            with filename.open('wb') as stream:
                count, size = package(stream)
            with zipfile.ZipFile(filename) as archive:
                broken = archive.testzip()
                if broken:
                    raise ValueError(f'Falha de integridade no ZIP: {broken}')
            filename.chmod(0o644)
            filename.replace(DESTINATION)
        finally:
            filename.unlink(missing_ok=True)
        target = str(DESTINATION.relative_to(ROOT))
    print(f'{target}: {count} arquivos, {size:,} bytes ({size / 1048576:.2f} MiB).')


if __name__ == '__main__':
    main()
