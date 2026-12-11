"""Prepare supplied videos and app captures without changing their originals.

One-time authoring helper: python -m pip install imageio-ffmpeg
python scripts/prepare-media.py C:/Users/f_mat/Downloads
"""
import shutil
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

root = Path(__file__).resolve().parent.parent
source = Path(sys.argv[1])
media = root / 'public' / 'media'
screens = root / 'public' / 'screens'
screens.mkdir(parents=True, exist_ok=True)
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()


def convert(*args):
    subprocess.run([ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', *map(str, args)], check=True)


for number in range(1, 10):
    shutil.copy2(source / f'DOMORA PIC_{number:02}.png', screens / f'app-{number:02}.png')

shutil.copy2(source / 'Domora_Por_Que_Final_Actualizado.mp4', media / 'por-que-domora-final.mp4')
for name in ['por-que-domora-final', 'recorrido']:
    convert('-i', media / f'{name}.mp4', '-frames:v', '1', '-q:v', '2', media / f'{name}-poster.jpg')
    frames = imageio_ffmpeg.read_frames(str(media / f'{name}.mp4'))
    metadata = next(frames)
    print(name, metadata['size'], 'duration:', metadata['duration'])
    frames.close()

convert('-i', media / 'introduccion.gif', '-frames:v', '1', '-q:v', '2', media / 'intro-poster.jpg')
convert('-i', media / 'introduccion.gif', '-vf',
        'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=PTS/1.1,pad=ceil(iw/2)*2:ceil(ih/2)*2',
        '-r', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', media / 'introduccion.mp4')
print('Capturas copiadas, primeros fotogramas extraídos e introducción convertida a MP4 a 30 fps.')
