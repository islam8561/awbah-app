#!/usr/bin/env python3
"""صورتين قايمة الودجت في الهاتف (previewImage في res/xml/awbah_*_widget.xml) من رسمة ColorTest.
   SHOTS=/tmp/x ANDROID_HOME=… bash tools/native/run.sh ColorTest && python3 tools/native/preview.py /tmp/x"""
import os,sys
from PIL import Image
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../native/android/res/drawable-xxhdpi')
for n in ('wprev_full','wprev_small'):
    im=Image.open(os.path.join(sys.argv[1],n+'.png')).convert('RGBA');im=im.crop(im.getbbox());p=os.path.join(out,n+'.webp');im.save(p,lossless=True,quality=100,method=6);print(n,im.size,os.path.getsize(p))
