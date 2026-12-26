from PIL import Image, ImageFilter
import numpy as np
import cv2

image = Image.open('assets/portrait-source.png').convert('RGB').resize((700,700), Image.Resampling.LANCZOS)
rgb = np.asarray(image)
gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(float) / 255
y, x = np.mgrid[:700,:700]
white = ((rgb.min(axis=2) > 210) & (np.ptp(rgb,axis=2)<23)).astype('uint8')
cv2.floodFill(white, None, (0,0), 2)
mask = cv2.GaussianBlur((white != 2).astype(float), (5,5), 0.8)
silhouette = np.abs(cv2.Laplacian(cv2.GaussianBlur(mask,(7,7),1.45),cv2.CV_64F))
local = np.abs(gray - cv2.GaussianBlur(gray,(0,0),2.4))
edges = cv2.Canny((gray*255).astype('uint8'), 44, 96)/255
edges = cv2.GaussianBlur(edges,(3,3),0.5)
sweep=(np.sin(y*1.51 + 9*cv2.GaussianBlur(gray,(0,0),2)) + 1)/2
grid=(np.sin(x*1.6 + y*.22)+1)/2
face = np.clip(gray-.06,0,1)
edge_energy=(local*2.4 + edges*.41 + silhouette*1.22)
portrait = (.045 + face*.38 + sweep**6*(.12+face*.48) + edge_energy)*mask
portrait *= np.clip((700-y)/185,0,1)**0.95
portrait *= .85 + np.clip((395-x)/600,0,.4)
portrait = np.clip(portrait + grid**14*mask*.10*(sweep**10),0,1)
out = np.empty((700,700,4),dtype='uint8')
out[:,:,0]=np.clip(25+145*portrait**1.8,0,255)
out[:,:,1]=np.clip(104+143*portrait**1.24,0,255)
out[:,:,2]=np.clip(188+67*portrait,0,255)
out[:,:,3]=np.clip(portrait*235,0,255)
canvas = Image.fromarray(out)
canvas.save('public/images/akira-contours.webp', quality=81, alpha_quality=75, method=6)
canvas.resize((660, 660), Image.Resampling.LANCZOS).save('public/images/akira-contours-660.webp', quality=79, alpha_quality=76, method=6)
canvas.resize((480, 480), Image.Resampling.LANCZOS).save('public/images/akira-contours-480.webp', quality=87, method=6)
Image.fromarray(np.uint8(portrait*255)).resize((235,235)).save('public/images/akira-depth.webp',lossless=True)

# A standalone vector fallback from sampled contour bands and brightness.
plane = cv2.resize(portrait, (350, 350), interpolation=cv2.INTER_AREA)
paths = []
for low, high, color, width in [
    (.085, .15, '#153653', .76),
    (.15, .215, '#21557c', .79),
    (.215, .32, '#3287b9', .88),
    (.32, .47, '#55b9e7', .97),
    (.47, 2, '#89dbff', 1.10),
]:
    segments = []
    for row in range(0, 350, 2):
        band = (plane[row] >= low) & (plane[row] < high)
        bounds = np.flatnonzero(np.diff(np.r_[False, band, False]))
        segments.extend(f'M{a} {row}h{max(1,b-a)}' for a, b in zip(bounds[::2], bounds[1::2]) if b - a > 1)
    paths.append(f'<path fill="none" stroke="{color}" stroke-width="{width}" d="{"".join(segments)}"/>')
with open('public/images/akira-contours.svg', 'w', encoding='utf-8') as svg:
    svg.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 350">\n' + '\n'.join(paths) + '\n</svg>\n')
