#!/bin/bash
find /workspace/src -type f \( -name "*.tsx" -o -name "*.css" \) -exec sed -i \
  -e 's/#1a1a2e/#0a0b0d/g' \
  -e 's/#2a2a45/#141518/g' \
  -e 's/#151522/#0c0c0d/g' \
  -e 's/#64477d/#2d3139/g' \
  -e 's/#a58cc3/#32f08c/g' \
  -e 's/#e0e0e0/#edeff2/g' \
  -e 's/#4ade80/#0fdc78/g' \
  -e 's/#fbbf24/#c2a857/g' \
  -e 's/#f87171/#f64d46/g' \
  -e 's/#22c55e/#0ab861/g' \
  {} +
