set -e
clang++ -std=c++20 -fobjc-arc -O3 -DSIX_GATES -framework Metal -framework Foundation ../walls/paint.mm -o artifacts/paint
