# Generates public/og.jpg (1200x630) in the "Night Shift" palette. Run: python scripts/make-og.py
# Uses a frame of public/video/rain.jpg as the backdrop.
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import os
ROOT = os.path.join(os.path.dirname(__file__), '..')
W, H = 1200, 630
INK, BONE, RED, GREEN, GREY = '#050505', '#f1ece2', '#ff2b2b', '#39ff8f', '#a7a39a'
F = 'C:/Windows/Fonts/'
impact = lambda s: ImageFont.truetype(F + 'impact.ttf', s)
mono = lambda s: ImageFont.truetype(F + 'consola.ttf', s)
serif = lambda s: ImageFont.truetype(F + 'georgiai.ttf', s)
bg = Image.open(os.path.join(ROOT, 'public', 'video', 'rain.jpg')).convert('RGB')
bg = bg.resize((W, int(bg.height * W / bg.width))).crop((0, 0, W, H))
bg = ImageEnhance.Brightness(bg).enhance(0.45)
shade = Image.new('RGB', (W, H), INK)
mask = Image.linear_gradient('L').rotate(90).resize((W, H))
im = Image.composite(bg, shade, mask)
d = ImageDraw.Draw(im)
d.text((60, 50), 'NKS_', font=mono(24), fill=BONE)
d.text((W - 60, 50), '05:47 · NOIDA, NCR', font=mono(20), fill=BONE, anchor='ra')
d.ellipse([60, 196, 72, 208], fill=GREEN)
d.text((84, 190), 'EMBEDDED SYSTEMS · EDGE AI · AUTONOMOUS ROBOTICS', font=mono(22), fill=GREEN)
d.text((56, 228), 'NILESH KUMAR', font=impact(132), fill=BONE)
d.text((56, 372), 'SRIVASTAVA', font=impact(132), fill=RED)
d.text((60, 540), 'Building technology beyond the screen.', font=serif(32), fill=BONE)
d.text((W - 60, 580), '● REC  scene_01_wake.mp4', font=mono(16), fill=RED, anchor='ra')
out = os.path.join(ROOT, 'public', 'og.jpg')
im.save(out, quality=82, optimize=True, progressive=True)
print(os.path.getsize(out))
