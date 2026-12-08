# Casio fx-CG50 + fx-991EX Style Calculator
## with Lex (Flex) + Yacc (Bison)

Dense, realistic button layout inspired by the real fx-CG50 and fx-991EX ClassWiz.

### Working features
- **MENU** – full mode list (Run-Matrix, Statistics, Distribution, Spreadsheet, Graph, Table, Equation, Inequality, Matrix, Vector, Complex, Base-N, Ratio, Conversion)
- **OPTN** – catalog of functions (Abs, Int, hyperbolic, nCr/nPr, integral/diff stubs, engineering symbols, complex, etc.)
- **SHIFT / ALPHA** layers with yellow / cyan labels
- Proper roots: `√(`, `∛(`, and **n-th root** `3ˣ√8`
- Angle modes Deg / Rad / Gra (cycle with OPTN → Angle)
- Graphing (Y=, Window, Zoom, Trace, Root)
- Table
- Scientific functions, factorial, nCr, nPr, Ans, ×10ˣ, ENG
- Lex + Yacc C engine for the same expression set

### How to run
1. Open `web/index.html` in a browser
2. Or: `cd web && python3 -m http.server 8080`

### Lex/Yacc
```bash
cd lexyacc
make
./calculator
```

### Notes on scope
A 100% complete commercial fx-CG50 + fx-991EX (full spreadsheet engine, 3D graph, all distribution tables, complete matrix editor, etc.) is not feasible in a single web project.  
This version gives you a dense, usable calculator that behaves like the real devices for the core scientific + graphing + mode navigation experience, with a real Lex/Yacc parser underneath.
