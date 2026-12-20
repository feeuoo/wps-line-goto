from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

output = Path(__file__).resolve().parents[1] / "addon" / "images" / "line-goto.png"
output.parent.mkdir(parents=True, exist_ok=True)

image = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((3, 3, 60, 60), radius=13, fill="#2563eb")
draw.rounded_rectangle((10, 10, 53, 53), radius=8, fill="#ffffff")

try:
    font = ImageFont.truetype("arial.ttf", 12)
except OSError:
    font = ImageFont.load_default()

for y, text in ((16, "1"), (28, "2"), (40, "3")):
    draw.text((15, y), text, fill="#64748b", font=font, anchor="lm")
    draw.rounded_rectangle((25, y - 2, 43, y + 2), radius=2, fill="#cbd5e1")

draw.line((42, 21, 50, 29, 42, 37), fill="#f59e0b", width=4, joint="curve")
draw.line((50, 29, 33, 29), fill="#f59e0b", width=4)
image.save(output, optimize=True)
print(output)
print(output.stat().st_size)
