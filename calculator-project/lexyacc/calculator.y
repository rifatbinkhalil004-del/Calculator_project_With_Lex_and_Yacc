%{
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>

void yyerror(const char *s);
int yylex(void);

double result = 0.0;
int angle_mode = 0; /* 0=deg 1=rad 2=gra */

static double to_rad(double x) {
  if (angle_mode==0) return x * M_PI / 180.0;
  if (angle_mode==2) return x * M_PI / 200.0;
  return x;
}
static double from_rad(double x) {
  if (angle_mode==0) return x * 180.0 / M_PI;
  if (angle_mode==2) return x * 200.0 / M_PI;
  return x;
}
static double factorial(double n) {
  if (n < 0 || n != floor(n) || n > 170) return NAN;
  double r = 1;
  for (int i = 2; i <= (int)n; i++) r *= i;
  return r;
}
static double nCr(double n, double r) {
  return factorial(n) / (factorial(r) * factorial(n-r));
}
static double nPr(double n, double r) {
  return factorial(n) / factorial(n-r);
}
%}

%union { double dval; }

%token <dval> NUMBER
%token PLUS MINUS MULTIPLY DIVIDE POWER FACT
%token LPAREN RPAREN COMMA EOL
%token SQRT CBRT SIN COS TAN ASIN ACOS ATAN
%token SINH COSH TANH LOG LN ABS NCR NPR FACTFN

%type <dval> expr term power unary primary args

%left PLUS MINUS
%left MULTIPLY DIVIDE
%right POWER
%right UMINUS
%right FACT

%%
input: /* empty */ | input line ;

line:
    EOL
  | expr EOL   { result = $1; printf("= %.12g\n", $1); }
  | error EOL  { yyerrok; printf("Error\n"); }
  ;

expr:
    expr PLUS term   { $$ = $1 + $3; }
  | expr MINUS term  { $$ = $1 - $3; }
  | term
  ;

term:
    term MULTIPLY power { $$ = $1 * $3; }
  | term DIVIDE power   { $$ = ($3==0) ? NAN : $1 / $3; }
  | power
  ;

power:
    unary POWER power { $$ = pow($1, $3); }
  | unary
  ;

unary:
    MINUS unary %prec UMINUS { $$ = -$2; }
  | primary FACT             { $$ = factorial($1); }
  | primary
  ;

primary:
    NUMBER
  | LPAREN expr RPAREN { $$ = $2; }
  | SQRT LPAREN expr RPAREN  { $$ = ($3<0)?NAN:sqrt($3); }
  | CBRT LPAREN expr RPAREN  { $$ = cbrt($3); }
  | SIN  LPAREN expr RPAREN  { $$ = sin(to_rad($3)); }
  | COS  LPAREN expr RPAREN  { $$ = cos(to_rad($3)); }
  | TAN  LPAREN expr RPAREN  { $$ = tan(to_rad($3)); }
  | ASIN LPAREN expr RPAREN  { $$ = from_rad(asin($3)); }
  | ACOS LPAREN expr RPAREN  { $$ = from_rad(acos($3)); }
  | ATAN LPAREN expr RPAREN  { $$ = from_rad(atan($3)); }
  | SINH LPAREN expr RPAREN  { $$ = sinh($3); }
  | COSH LPAREN expr RPAREN  { $$ = cosh($3); }
  | TANH LPAREN expr RPAREN  { $$ = tanh($3); }
  | LOG  LPAREN expr RPAREN  { $$ = ($3<=0)?NAN:log10($3); }
  | LN   LPAREN expr RPAREN  { $$ = ($3<=0)?NAN:log($3); }
  | ABS  LPAREN expr RPAREN  { $$ = fabs($3); }
  | FACTFN LPAREN expr RPAREN { $$ = factorial($3); }
  | NCR LPAREN expr COMMA expr RPAREN { $$ = nCr($3,$5); }
  | NPR LPAREN expr COMMA expr RPAREN { $$ = nPr($3,$5); }
  ;

%%
void yyerror(const char *s){ fprintf(stderr,"Error: %s\n",s); }

int main(void){
  printf("============================================\n");
  printf("  Lex/Yacc Scientific Calculator (fx-CG50)\n");
  printf("============================================\n");
  printf("Angle: Deg (change in source angle_mode)\n");
  printf("Functions: sin cos tan asin acos atan\n");
  printf("           sinh cosh tanh log ln sqrt cbrt\n");
  printf("           abs nCr nPr fact !  ^  pi e\n");
  printf("Examples: sin(30)  nCr(5,2)  5!  sqrt(2)^2\n");
  printf("--------------------------------------------\n");
  yyparse();
  return 0;
}
