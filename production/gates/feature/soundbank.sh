set -eu
clang++ -std=c++17 -O3 -framework AudioToolbox -framework AudioUnit orchestra.mm -o artifacts/orchestra
