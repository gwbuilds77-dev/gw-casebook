$ff="../../../node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe"
$i=0
foreach($name in 'idle','walk','surprise'){
 & $ff -loglevel error -y -ss ($i*2) -i reel.mp4 -frames:v 120 -crf 15 "$name.mp4"
 $frame=@(30,11,48)[$i]
 & $ff -loglevel error -y -i "$name.mp4" -vf "select=eq(n\,$frame)" -frames:v 1 "$name.png"
 $i++
}
& $ff -loglevel error -y -i reel.mp4 -vf "select='eq(n,30)+eq(n,72)+eq(n,120)+eq(n,130)+eq(n,140)+eq(n,150)+eq(n,285)+eq(n,350)',scale=360:-2,tile=2x4" -frames:v 1 check.png
