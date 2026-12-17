set -eu
B="${BLENDER:-production/beijing/artifacts/vol/Blender.app/Contents/MacOS/Blender}"
"$B" -b --factory-startup --python-exit-code 1 --python production/beijing/film.py
"$B" -b --factory-startup --python-exit-code 1 --python production/beijing/movie.py
