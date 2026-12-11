"""Editable dimensional SVG illustrations for Domora's four benefits."""
from pathlib import Path
import resvg_py

root = Path(__file__).resolve().parent.parent
icons = root / 'public' / 'icons'
icons.mkdir(parents=True, exist_ok=True)
review = root / 'tmp' / 'icons'
review.mkdir(parents=True, exist_ok=True)
definitions = '<defs><linearGradient id="blue" x1="0%" y1="0%" x2="80%" y2="100%"><stop offset="0%" stop-color="#28c7ed"/><stop offset="100%" stop-color="#087da4"/></linearGradient><linearGradient id="light" x1="0%" y1="0%" x2="80%" y2="100%"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#d2eaf3"/></linearGradient><linearGradient id="green" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#b1db47"/><stop offset="100%" stop-color="#6da31b"/></linearGradient></defs>'
art = {
    'security': '<path d="m60 15 35 14v28c0 24-15 42-35 51-20-9-35-27-35-51V29Z" fill="#06617e" transform="translate(3 3)"/><path d="m60 12 35 14v28c0 24-15 42-35 51-20-9-35-27-35-51V26Z" fill="url(#blue)"/><path d="m60 20 27 11v22c0 20-11 34-27 43-16-9-27-23-27-43V31Z" fill="url(#light)"/><path d="m45 55 11 11 21-25" fill="none" stroke="#608f18" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 2)"/><path d="m45 55 11 11 21-25" fill="none" stroke="url(#green)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>',
    'resources': '<rect x="23" y="20" width="77" height="77" rx="14" fill="#076582"/><rect x="18" y="15" width="77" height="77" rx="14" fill="url(#light)" stroke="#c6e3ec"/><path d="M30 78h53" stroke="#adcdd9" stroke-width="2"/><rect x="31" y="55" width="11" height="21" rx="3" fill="#087da4"/><rect x="49" y="41" width="11" height="35" rx="3" fill="url(#blue)"/><rect x="67" y="29" width="11" height="47" rx="3" fill="url(#green)"/><circle cx="91" cy="88" r="18" fill="#608f18"/><circle cx="88" cy="84" r="18" fill="url(#green)"/><path d="m81 84 5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
    'heritage': '<path d="m29 49 38-28 35 31v44H29Z" fill="#076582"/><path d="m23 48 37-29 35 29v43H23Z" fill="url(#light)"/><path d="m60 11 47 37-8 10-39-31-39 31-8-10Z" fill="#076582" transform="translate(0 4)"/><path d="m60 11 47 37-8 10-39-31-39 31-8-10Z" fill="url(#blue)"/><path d="M82 20h10v23L82 35Z" fill="url(#blue)"/><rect x="40" y="48" width="16" height="15" rx="3" fill="url(#blue)"/><path d="M48 48v15m-8-7.5h16" stroke="#e5f8ff" stroke-width="2"/><rect x="65" y="48" width="15" height="39" rx="3" fill="url(#blue)"/><path d="M17 89h85l-5 11H22Z" fill="#649b17"/><path d="m17 85 85 0-5 11H22Z" fill="url(#green)"/>',
    'community': '<circle cx="37" cy="39" r="15" fill="#066582"/><circle cx="35" cy="35" r="15" fill="url(#blue)"/><path d="M13 87V72a23 23 0 0 1 46 0v15Z" fill="#066582" transform="translate(3 3)"/><path d="M11 84V70a24 24 0 0 1 48 0v14Z" fill="url(#blue)"/><circle cx="84" cy="43" r="14" fill="#65971b"/><circle cx="82" cy="39" r="14" fill="url(#green)"/><path d="M62 88V73a21 21 0 0 1 42 0v15Z" fill="#64971a"/><path d="M60 85V71a22 22 0 0 1 44 0v14Z" fill="url(#green)"/><circle cx="60" cy="55" r="15" fill="#bfdce7"/><circle cx="58" cy="51" r="15" fill="url(#light)"/><path d="M34 103V88a25 25 0 0 1 50 0v15Z" fill="#abcbd9"/><path d="M31 99V84a26 26 0 0 1 52 0v15Z" fill="url(#light)"/>',
}
for name, shapes in art.items():
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 120 120">{definitions}<ellipse cx="61" cy="108" rx="41" ry="5" fill="#1d3348" opacity=".07"/>{shapes}</svg>'
    target = icons / f'{name}.svg'
    target.write_text(svg, encoding='utf-8')
    png = review / f'{name}.png'
    png.write_bytes(resvg_py.svg_to_bytes(svg_string=svg, width=128, height=128))
    print(name, 'SVG:', target.stat().st_size, 'PNG:', png.stat().st_size, '128x128')
