#!/bin/sh
# Sunucu dosyasını ortak çekirdekten üretir
{ cat cekirdek.js; cat sunucu/bagdastirici.gs; } > sunucu/Kod.gs
