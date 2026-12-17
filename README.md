[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Masque999/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Masque999/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

# Fastest Bulk IBAN Checksum Validator in Node

Validates every line of the input file as an IBAN and writes one answer
line per input line: `CC VALID`, `CC INVALID`, or `XX INVALID` when the
first two non-space characters are not both ASCII letters.

The program is a single pass over the input bytes in `main.ts`: spaces
are skipped and lower-case letters folded as bytes arrive, the body of
each IBAN is accumulated modulo 97 with lazy reduction, and the four
head characters are folded in at the end of the line (they expand to
six decimal digits, and 10^6 mod 97 is 27). A line whose answer is
already decided is skipped with a native newline search. No line is
ever materialised as a string and no BigInt is used.

Run it with Node.js 22 or later:

    node main.ts

It reads the only file in `MAKEFUN_INPUT_DIR` (default `/input`) and
writes the matching `.out` file to `MAKEFUN_OUTPUT_DIR` (default
`/output`).
