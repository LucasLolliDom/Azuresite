#!/usr/bin/env bash
# Prepara os trechos filmados: extrai os quadros que o HTML mostra um a um.
cd "$(dirname "$0")"; T=../video/topo.mp4;
x(){ mkdir -p build/clipes/$1; [ -s build/clipes/$1/0001.jpg ] || ffmpeg -v error -y -ss $3 -t $4 -i $2 -vf "${5:-null}" -q:v 2 build/clipes/$1/%04d.jpg; }
# a serra de materiais do vídeo 05: quadros com transparência
s=build/clipes/serra; mkdir -p $s; [ -s $s/0096.webp ] || ffmpeg -v error -y -c:v libvpx-vp9 -i clipes/serra.webm -c:v libwebp -q:v 92 $s/%04d.webp
x porta clipes/porta.mp4 0 6 & x pergunta clipes/pergunta.mp4 0 6 & x aereo $T 0 3 & wait
x fachada $T 6 3 & x tintas $T 9 3 & x cimento $T 21 3 & wait
x doca $T 27 3 & x caminhao $T 30 3 & x predio $T 39 3 minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc & wait
# trechos dos próprios vídeos, usados na proposta (só depois que eles existem)
v(){ [ -f build/$2.mp4 ] || return 0; mkdir -p build/clipes/$1; [ build/clipes/$1/0001.jpg -nt build/$2.mp4 ] || ffmpeg -v error -y -ss $3 -t $4 -i build/$2.mp4 -vf scale=1280:-1 -q:v 2 build/clipes/$1/%04d.jpg; }
v v1 01-reajuste-de-precos 22.5 5 & v v1b 01-reajuste-de-precos 15.2 6.7 & v v2 02-replicar-para-os-visiveis 12.2 5.8 & v v3 03-ericka 45.7 4.7 & wait
[ -f build/01-reajuste-de-precos.mp4 ] && ffmpeg -v error -y -ss 9.2 -i build/01-reajuste-de-precos.mp4 -frames:v 1 -q:v 2 build/capa.jpg
{ printf 'window.QUADROS={'; for d in build/clipes/*/; do n=$(basename $d); printf '"%s":%s,' $n $(ls $d | wc -l); done; echo '};'; } > build/clipes.js; cat build/clipes.js
