"""Generate PNG PWA icons with Pillow using the original LittleWithin sprout."""

from pathlib import Path
from PIL import Image, ImageDraw


def path(start, control1, control2, end):
    return [
        tuple(sum(k * point[axis] for k, point in zip(
            ((1 - t)**3, 3 * t * (1 - t)**2, 3 * t**2 * (1 - t), t**3),
            (start, control1, control2, end))) for axis in (0, 1))
        for t in (step / 40 for step in range(41))
    ]


root = Path("public/icons")
root.mkdir(parents=True, exist_ok=True)
for size, maskable in ((192, False), (512, False), (512, True)):
    canvas = Image.new("RGBA", (1024, 1024), "#eee3f0" if maskable else (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    if not maskable:
        draw.rounded_rectangle((24, 24, 1000, 1000), radius=230, fill="#eee3f0")
    shapes = [
        path((505, 739), (514, 671), (515, 560), (511, 479)),
        path((510, 566), (439, 553), (356, 501), (350, 409))
        + path((350, 409), (451, 392), (511, 454), (510, 566)),
        path((515, 510), (516, 408), (580, 310), (688, 306))
        + path((688, 306), (695, 404), (632, 495), (515, 510)),
    ]
    for shape in shapes:
        draw.line(shape, width=35, fill="#674078", joint="curve")
        for x, y in (shape[0], shape[-1]):
            draw.ellipse((x-17, y-17, x+17, y+17), fill="#674078")
    name = f"maskable-{size}.png" if maskable else f"icon-{size}.png"
    canvas.resize((size, size), Image.Resampling.LANCZOS).save(root / name, optimize=True)
