#!/bin/bash
# Films every tile again and encodes it, for when the portfolio has changed. Takes about five minutes; name tiles to do only those:
#   scripts/film/shoot.sh hero pair
set -euo pipefail
cd "$(dirname "$0")"
want=" ${*:-hero small pair apps beacon modules climb frames shelf notes contact layers} "
tile() { # name, scale to film at, CSS width, gap, then what encode.py takes
    [[ $want == *" $1 "* ]] || return 0
    node film.mjs "$1" 15 "" "$2"
    CSS=$3 GAP=$4 python3 encode.py "$1" "${@:5}"
}
tile hero    1.5  846    0  1360 4 44 45 44
tile small   2    340    0  700  4 44 0  16
tile pair    1.25 418    0  800  4 46 0  110
tile apps    1.25 418    10 800  4 46 0  8
tile beacon  1.25 505.7  0  900  4 46 0  60
tile modules 1.25 330.25 10 620  4 44 0  6
tile climb   1.25 330.25 0  620  5 46 0  5
tile frames  1.25 505.7  10 900  4 46 0  20
tile shelf   1.25 846    0  1360 2 44 0  4
tile notes   1    321    0  560  4 46 0  6
tile contact 1.25 846    0  1360 4 42 0  75
if [[ $want == *' layers '* ]]; then node film.mjs layers 3 "" 2; python3 layers.py; fi
