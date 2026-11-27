"""Render complete encoded font runs with HarfBuzz and FreeType (build tools only)."""
import ctypes
import pathlib
import sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / '.cache/reading-build-libs'))
import freetype
import uharfbuzz as hb
from PIL import Image, ImageChops

class WordFont:
    def __init__(self, path, size):
        self.font = hb.Font(hb.Face(path.read_bytes()))
        self.font.scale = (size * 64, size * 64)
        hb.ot_font_set_funcs(self.font)
        self.face = freetype.Face(str(path))
        self.face.set_pixel_sizes(0, size)
        self.cache = {}

    def render(self, text):
        if text in self.cache:
            return self.cache[text]
        buffer = hb.Buffer()
        buffer.add_str(text)
        buffer.direction = 'rtl'
        buffer.script = 'arab'
        buffer.language = 'ar'
        hb.shape(self.font, buffer)
        pieces = []
        pen = 0.0
        for info, position in zip(buffer.glyph_infos, buffer.glyph_positions):
            assert info.codepoint != 0, 'Missing shaped source glyph'
            assert position.y_advance == 0
            self.face.load_glyph(info.codepoint, freetype.FT_LOAD_RENDER | freetype.FT_LOAD_TARGET_NORMAL)
            slot = self.face.glyph
            bitmap = slot.bitmap
            if bitmap.width and bitmap.rows:
                assert bitmap.pixel_mode == freetype.FT_PIXEL_MODE_GRAY and bitmap.pitch >= bitmap.width
                # Copy the pinned FreeType wrapper's bitmap buffer in one operation.
                pixels = ctypes.string_at(bitmap._FT_Bitmap.buffer, bitmap.pitch * bitmap.rows)
                image = Image.frombytes('L', (bitmap.width, bitmap.rows), pixels,
                                        'raw', 'L', bitmap.pitch)
                x = round(pen + position.x_offset / 64) + slot.bitmap_left
                y = -round(position.y_offset / 64) - slot.bitmap_top
                pieces.append((x, y, image))
            pen += position.x_advance / 64
        assert pieces, repr(text)
        left = min(x for x, _, _ in pieces)
        top = min(y for _, y, _ in pieces)
        right = max(x + image.width for x, _, image in pieces)
        bottom = max(y + image.height for _, y, image in pieces)
        image = Image.new('L', (right - left, bottom - top))
        for x, y, part in pieces:
            bounds = (x - left, y - top, x - left + part.width, y - top + part.height)
            image.paste(ImageChops.lighter(image.crop(bounds), part), bounds[:2])
        result = {'image': image, 'box': (left, top, right, bottom), 'advance': pen}
        self.cache[text] = result
        return result

