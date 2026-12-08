CC=gcc
CFLAGS=-Wall -O2
LEX=flex
YACC=bison
YFLAGS=-d -y
TARGET=calculator

all: $(TARGET)
$(TARGET): lex.yy.c y.tab.c
	$(CC) $(CFLAGS) -o $@ lex.yy.c y.tab.c -lm
lex.yy.c: calculator.l y.tab.h
	$(LEX) calculator.l
y.tab.c y.tab.h: calculator.y
	$(YACC) $(YFLAGS) calculator.y
run: $(TARGET)
	./$(TARGET)
clean:
	rm -f $(TARGET) lex.yy.c y.tab.c y.tab.h *.o
