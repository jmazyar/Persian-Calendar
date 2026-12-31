"""fonts.py - makes the fonts of the app small: only the letters that Persian and the few English words need.

    pip install fonttools brotli
    python3 assets/tools/fonts.py FOLDER

FOLDER has the full fonts under the names of web/fonts, for example from Google Fonts. The headings are always bold,
so the Nastaliq font keeps only that weight.
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

PERSIAN = "ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهیءآأؤئإةيكى" + "".join(map(chr, [*range(0x64B, 0x656), 0x670])) + "۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩" + "،؛؟٪٫٬ـ\u200c\u200d\u200e "
LATIN = "".join(map(chr, range(0x20, 0x7F))) + "«»–—‘’“”…·×\u00a0"
FONTS = {"notonastaliqurdu-400-arabic": (PERSIAN, 700), "vazirmatn-400-arabic": (PERSIAN, None), "alegreyasans-400-latin": (LATIN, None), "alegreyasans-700-latin": (LATIN, None)}

out = Path(__file__).resolve().parents[2] / "web" / "fonts"
for name, (text, weight) in FONTS.items():
    font = TTFont(Path(sys.argv[1]) / f"{name}.woff2")
    if weight:
        font = instancer.instantiateVariableFont(font, {"wght": weight})
    options = subset.Options(flavor="woff2", layout_features=["*"])
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    subset.save_font(font, out / f"{name}.woff2", options)
    print(name, (out / f"{name}.woff2").stat().st_size)
