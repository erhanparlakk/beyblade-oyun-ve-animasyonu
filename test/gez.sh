#!/bin/bash
# İki tarayıcıyla dört noktanın görüntüsünü alır, yan yana koyar. test/gez.sh KLASÖR ÇIKTI n1 n2 n3 n4 (nokta: x,z,açı)
D="$(dirname "$0")"; K=$1; C=$2; shift 2
timeout 85 node "$D/dunya.js" "$K" gez "$1" "$2" 2>&1 | cut -c1-700 | grep -v "kuruldu\|taşma" & timeout 85 node "$D/dunya.js" "$K" gez "$3" "$4" 2>&1 | cut -c1-700 | grep -v "kuruldu\|taşma" & wait
python3 - "$K" "$C" "$@" <<'P'
import sys
from PIL import Image
k,c,*L=sys.argv[1:];o=Image.new('RGB',(1560,664))
for i,n in enumerate(L): o.paste(Image.open(f"{k}/d_gez{n.replace(',','_')}.png").resize((390,664)),(i*390,0))
o.save(f"{k}/{c}.png")
P
