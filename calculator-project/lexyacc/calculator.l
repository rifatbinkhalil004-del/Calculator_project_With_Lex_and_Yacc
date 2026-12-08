%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "y.tab.h"
%}

%%

[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]+)?  { yylval.dval = atof(yytext); return NUMBER; }

"+"     { return PLUS; }
"-"     { return MINUS; }
"*"     { return MULTIPLY; }
"/"     { return DIVIDE; }
"^"     { return POWER; }
"!"     { return FACT; }
"("     { return LPAREN; }
")"     { return RPAREN; }
","     { return COMMA; }

"sqrt"  { return SQRT; }
"cbrt"  { return CBRT; }
"sin"   { return SIN; }
"cos"   { return COS; }
"tan"   { return TAN; }
"asin"  { return ASIN; }
"acos"  { return ACOS; }
"atan"  { return ATAN; }
"sinh"  { return SINH; }
"cosh"  { return COSH; }
"tanh"  { return TANH; }
"log"   { return LOG; }
"ln"    { return LN; }
"abs"   { return ABS; }
"nCr"   { return NCR; }
"nPr"   { return NPR; }
"fact"  { return FACTFN; }

"pi"    { yylval.dval = 3.14159265358979323846; return NUMBER; }
"e"     { yylval.dval = 2.71828182845904523536; return NUMBER; }

[ \t]+  ;
\n      { return EOL; }
.       { printf("Invalid: %s\n", yytext); }

%%
int yywrap(void){ return 1; }
