import sys
from PIL import Image, ImageDraw
d, names = sys.argv[1], sys.argv[3:]
ims = [Image.open(f'{d}/{n}.png').resize((640, 360)) for n in names]
c = Image.new('RGB', (650 * 3, 380 * ((len(ims) + 2) // 3)), 'white'); dr = ImageDraw.Draw(c)
for i, (n, im) in enumerate(zip(names, ims)):
    x, y = (i % 3) * 650, (i // 3) * 380
    c.paste(im, (x, y + 18)); dr.text((x + 4, y + 3), n, fill='black')
c.save(sys.argv[2])
