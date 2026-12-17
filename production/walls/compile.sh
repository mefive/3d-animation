set -e
clang++ -std=c++20 -fobjc-arc -O3 -framework Metal -framework Foundation paint.mm -o artifacts/paint
