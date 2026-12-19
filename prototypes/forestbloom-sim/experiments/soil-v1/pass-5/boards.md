# Example boards

R strong scorer, W weak scorer, K converter, M mover, D depositor. The number is the turn it was planted. 24 seasons, δ 0.75. Every board is replayed before printing.

## Current map: no soil card is worth a turn

The best plan only adapts: strong scorers go to the best natural land.

```text
Natural Mult                  Starting Potential            equal, all cells              scorers only
 1.12 0.97 0.70 0.55 0.83       0.7  1.9  4.1  5.2  5.9         .    .    .    .    .         .    .    .    .    .
 0.96 0.91 0.82 0.77 0.99       0.5  1.9  4.5  6.0  5.9         .    .    .    .    .         .    .    .    .    .
 0.66 0.79 1.04 1.18 1.30       0.2  2.0  5.4  7.3  6.0         .    .    .    .   W5         .    .    .    .   W5
 0.50 0.73 1.16 1.40 1.46       0.0  2.1  5.9  8.0  6.1         .    .    .   W4   W3         .    .    .   W4   W3
 0.71 0.92 1.30 1.50 1.48       0.1  1.9  5.1  6.9  5.6         .    .   W6   R1   R2         .    .   W6   R1   R2
```

Map 2001, Potential up to 8, strong scorer 60.

- equal, all cells: 5330 Vitality, 0.0 P converted, 0.0 moved
- scorers only: 5330 Vitality, 0.0 P converted, 0.0 moved

## Current map, stronger scorers: making Potential on the spot

A depositor reshapes poor supply without any transport.

```text
Natural Mult                  Starting Potential            depositor allowed             no mover
 1.12 0.97 0.70 0.55 0.83       0.7  1.9  4.1  5.2  5.9         .    .    .    .    .         .    .    .    .    .
 0.96 0.91 0.82 0.77 0.99       0.5  1.9  4.5  6.0  5.9         .    .    .    .    .         .    .    .    .    .
 0.66 0.79 1.04 1.18 1.30       0.2  2.0  5.4  7.3  6.0         .    .    .    .   D5         .    .    .   W6   W5
 0.50 0.73 1.16 1.40 1.46       0.0  2.1  5.9  8.0  6.1         .    .    .   K3   R2         .    .    .   K3   R2
 0.71 0.92 1.30 1.50 1.48       0.1  1.9  5.1  6.9  5.6         .    .   D6   R1   D4         .    .    .   R1   W4
```

Map 2001, Potential up to 8, strong scorer 150.

- depositor allowed: 12354 Vitality, 92.2 P converted, 0.0 moved
- no mover: 11753 Vitality, 34.2 P converted, 0.0 moved

## Equal split over all cells succeeds

Its largest gain over the best plan without a mover.

```text
Natural Mult                  Starting Potential            equal, all cells              no mover
 0.61 0.84 1.27 1.50 1.23      48.0 41.8 30.3 24.1 21.2        M2   R3   K4    .    .        K1   R3   K4    .    .
 0.60 0.76 1.07 1.24 1.05      35.9 32.2 25.4 21.8 17.5        R6   K1    .    .    .        R6   K2   W5    .    .
 0.58 0.63 0.71 0.76 0.70      13.4 14.5 16.4 17.5 10.6        K5    .    .    .    .         .    .    .    .    .
 0.57 0.55 0.52 0.50 0.52       1.3  4.9 11.6 15.2  6.9         .    .    .    .    .         .    .    .    .    .
 0.71 0.69 0.66 0.64 0.67       0.0  4.9 14.0 18.9 16.1         .    .    .    .    .         .    .    .    .    .
```

Map 2003, Potential up to 48, strong scorer 150.

- equal, all cells: 21550 Vitality, 264.8 P converted, 46.0 moved
- no mover: 18320 Vitality, 252.2 P converted, 0.0 moved

## Trees only beats all cells

The player steers the split by choosing which trees stand beside the mover.

```text
Natural Mult                  Starting Potential            equal, trees only             equal, all cells
 1.12 0.97 0.70 0.55 0.83       2.0  5.6 12.2 15.7 17.6         .    .    .    .    .         .    .    .    .    .
 0.96 0.91 0.82 0.77 0.99       1.5  5.8 13.6 17.9 17.8         .    .    .    .    .         .    .    .    .    .
 0.66 0.79 1.04 1.18 1.30       0.5  6.1 16.3 21.9 18.1         .    .    .   M5    .         .    .    .    .   K6
 0.50 0.73 1.16 1.40 1.46       0.0  6.2 17.8 24.0 18.3         .    .   M6   R2   K3         .    .    .   K3   R2
 0.71 0.92 1.30 1.50 1.48       0.4  5.6 15.3 20.6 16.7         .    .    .   K4   R1         .    .   K5   R1   M4
```

Map 2001, Potential up to 24, strong scorer 150.

- equal, trees only: 19374 Vitality, 152.7 P converted, 39.6 moved
- equal, all cells: 14091 Vitality, 176.0 P converted, 16.7 moved

## Targeting converter cells fails

Its largest loss against the plain rule.

```text
Natural Mult                  Starting Potential            equal, converter cells        equal, all cells
 1.50 1.35 1.08 0.93 0.89      24.0 17.8  6.2  0.0  1.9        M3   R6   K5    .    .        M3   R6   K5    .    .
 1.38 1.23 0.96 0.82 0.83      20.2 15.0  5.4  0.3  2.1        R1   K4    .    .    .        R1   K2    .    .    .
 1.15 1.01 0.75 0.61 0.71      13.0  9.9  4.0  0.8  2.3        K2    .    .    .    .        K4    .    .    .    .
 1.03 0.89 0.64 0.50 0.64       9.2  7.1  3.2  1.1  2.5         .    .    .    .    .         .    .    .    .    .
 1.00 0.90 0.73 0.63 0.75      13.5 10.3  4.4  1.2  1.9         .    .    .    .    .         .    .    .    .    .
```

Map 2008, Potential up to 24, strong scorer 150.

- equal, converter cells: 13669 Vitality, 120.6 P converted, 24.0 moved
- equal, all cells: 14411 Vitality, 120.6 P converted, 24.0 moved

## Preparing empty land

5.0 P reached cells before anything was planted on them.

```text
Natural Mult                  Starting Potential            equal, all cells              equal, trees only
 0.61 0.84 1.27 1.50 1.23      48.0 41.8 30.3 24.1 21.2        M2   R3   K4    .    .        K1   R3   M4    .    .
 0.60 0.76 1.07 1.24 1.05      35.9 32.2 25.4 21.8 17.5        R6   K1    .    .    .        R5   K2    .    .    .
 0.58 0.63 0.71 0.76 0.70      13.4 14.5 16.4 17.5 10.6        K5    .    .    .    .        M6    .    .    .    .
 0.57 0.55 0.52 0.50 0.52       1.3  4.9 11.6 15.2  6.9         .    .    .    .    .         .    .    .    .    .
 0.71 0.69 0.66 0.64 0.67       0.0  4.9 14.0 18.9 16.1         .    .    .    .    .         .    .    .    .    .
```

Map 2003, Potential up to 48, strong scorer 60.

- equal, all cells: 8620 Vitality, 264.8 P converted, 46.0 moved
- equal, trees only: 10366 Vitality, 241.5 P converted, 43.7 moved

