#!/bin/bash
# test/film.sh KLASÖR ÇIKTI [tema]: vitrin ve arena karelerini yan yana koyar
D="$(dirname "$0")"; timeout 85 node "$D/film.js" "$1" vitrin & timeout 85 node "$D/film.js" "$1" arena "${3:-0}" & wait
python3 - "$1" "$2" <<'P'
import sys
from PIL import Image
k,c=sys.argv[1:];o=Image.new('RGB',(1950,664))
for i,n in enumerate(['v0','v1','v2','a1','a2']): o.paste(Image.open(f"{k}/{n}.png").resize((390,664)),(i*390,0))
o.save(f"{k}/{c}.png")
P
