from PIL import Image, ImageDraw, ImageFont
import os

# Cargar el logo original
logo_path = "public/logo-bedoya.png"
logo = Image.open(logo_path)

print(f"Logo original: {logo.size}, modo: {logo.mode}")

# Crear canvas de 1200x630px (formato OG estándar)
canvas = Image.new('RGB', (1200, 630), color='#1e3a5f')  # Fondo navy
draw = ImageDraw.Draw(canvas)

# Redimensionar logo para que quepa bien (máximo 350px de alto)
logo_height = 350
logo_width = int(logo.width * (logo_height / logo.height))
logo_resized = logo.resize((logo_width, logo_height), Image.Resampling.LANCZOS)

# Convertir a RGB si tiene transparencia
if logo_resized.mode == 'RGBA':
    background = Image.new('RGB', logo_resized.size, (255, 255, 255))
    background.paste(logo_resized, mask=logo_resized.split()[3])
    logo_resized = background

# Centrar logo
x = (1200 - logo_width) // 2
y = (630 - logo_height) // 2 - 30

canvas.paste(logo_resized, (x, y))

# Agregar texto debajo del logo
try:
    font_large = ImageFont.truetype("arial.ttf", 48)
    font_small = ImageFont.truetype("arial.ttf", 28)
except:
    font_large = ImageFont.load_default()
    font_small = ImageFont.load_default()

# Texto principal
text_main = "Inversiones Bedoya"
bbox = draw.textbbox((0, 0), text_main, font=font_large)
text_width = bbox[2] - bbox[0]
text_x = (1200 - text_width) // 2
text_y = y + logo_height + 20
draw.text((text_x, text_y), text_main, fill='#d4af37', font=font_large)

# Texto secundario
text_sub = "Tu tienda virtual"
bbox2 = draw.textbbox((0, 0), text_sub, font=font_small)
text_width2 = bbox2[2] - bbox2[0]
text_x2 = (1200 - text_width2) // 2
text_y2 = text_y + 60
draw.text((text_x2, text_y2), text_sub, fill='#ffffff', font=font_small)

# Guardar como JPG optimizado
output_path = "public/og-image.jpg"
canvas.save(output_path, 'JPEG', quality=85, optimize=True)

size_kb = os.path.getsize(output_path) / 1024
print(f"✅ Imagen OG creada: {output_path}")
print(f"Dimensiones: 1200x630px")
print(f"Peso: {size_kb:.2f} KB")