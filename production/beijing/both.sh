set -eu
B="${BLENDER:-production/beijing/artifacts/vol/Blender.app/Contents/MacOS/Blender}"
for opt in --low --high;do
 "$B" -b --factory-startup --python-exit-code 1 --python production/beijing/build.py -- "$opt"
 "$B" -b --factory-startup --python-exit-code 1 --python production/beijing/suburban.py -- "$opt"
done
