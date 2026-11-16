/****************************************************************************
 * Parameter :								    *
 *--------------------------------------------------------------------------*
 * Rueckgabewert :							    *
 *--------------------------------------------------------------------------*
 * Externe Variablen :							    *
 *--------------------------------------------------------------------------*
 * Modul	:							    *
 * Sprache	: ANSI-C						    *
 * Autor	: R. Hoppe						    *
 * Beschreibung	:							    *
 *--------------------------------------------------------------------------*
 * Version	:  1.000 20.07.1991	RH	startup			    *
 ****************************************************************************/

#include <stdio.h>
#include <stdlib.h>
#include <conio.h>
#include <alloc.h>
#include <graphics.h>

#include "d:\nippon\system.h"
#include "d:\nippon\defs.h"

#define BGIPATH "c:\\compiler\\borlandc\\bgi"
#define COLUMNS 64
#define LINES   64
#define BUFSIZE COLUMNS


BYTE
    colortabAb[ 64 ] =
    {
	BLUE,		/* Wasser */
	GREEN,		/* Land */
	DARKGRAY,	/* Steinfliesen */
	LIGHTGREEN,	/* Boden gruen */
	RED,		/* Teppich 1 */
	LIGHTBLUE,	/* Teppich 2 */
	BROWN,		/* Holzboden */
	CYAN,		/* Kachelboden */
	WHITE,		/* Wand */
	YELLOW,		/* Mauer */
	LIGHTGRAY,	/* Saeule */
	LIGHTRED,	/* Shoij-Wand w */
	LIGHTRED,	/* Shoij-Wand s */
	LIGHTRED,	/* Shoij-Tuer w */
	LIGHTRED,	/* Shoij-Tuer s */
	GREEN,		/* Baum */
	GREEN,		/* Busch */
	YELLOW,		/* Lampe */
	LIGHTRED,	/* Teppich 3 */
	LIGHTRED,	/* Vase */
	LIGHTBLUE,	/* Buddha klein */
	YELLOW,		/* Buddha ol */
	YELLOW,		/* Buddha or */
	YELLOW,		/* Buddha ul */
	YELLOW,		/* Buddha ur */
	BROWN,		/* Scroll */
	LIGHTGRAY,	/* Waffe */
	LIGHTGRAY,	/* Ruestung */
	LIGHTBLUE,	/* Drugs */
	MAGENTA,	/* Mag. Feld */
	BROWN,		/* Schiff */
	YELLOW,		/* Gold */
	YELLOW,		/* Opferschale */
	RED,		/* Feuer */
	CYAN,		/* Space [ */
	CYAN,		/* Space ] */
	CYAN,		/* Space = */
	CYAN,		/* A */
	CYAN,		/* B */
	CYAN,		/* C */
	CYAN,		/* D */
	CYAN,		/* E */
	CYAN,		/* F */
	CYAN,		/* G */
	CYAN,		/* H */
	CYAN,		/* I */
	CYAN,		/* J */
	CYAN,		/* K */
	CYAN,		/* L */
	CYAN,		/* M */
	CYAN,		/* N */
	CYAN,		/* O */
	CYAN,		/* P */
	CYAN,		/* R */
	CYAN,		/* S */
	CYAN,		/* T */
	CYAN,		/* U */
	CYAN,		/* V */
	CYAN,		/* W */
	CYAN,		/* Y */
	CYAN,		/* Z */
	CYAN,		/* Tisch */
	BLACK,		/* Void */
	BLACK		/* Blank */
    };

int main( int argc, char *argv[] )
{
    BOOL
	okF;
    FILE
	*infilePs;
    BYTE
	lineAb[ COLUMNS ];
    int
	lnI,
	clI;
    size_t
	readT;


    printf("\n\rZeigt eine NIPPON Stadtkarte als 640*480 Bitmap.");
    printf("\n\r Aufruf SHOWCITY mapfile \n\r");
    if ( okF = ( ( argc == 2 ) &&
		 ( infilePs = fopen( argv[1], "rb+" ) ) )
       )
    {
	lnI = DETECT;
	initgraph( &lnI, &clI, BGIPATH );
	for ( lnI = 0; (lnI < LINES) && okF; lnI++ )
	{
	    readT = fread( lineAb, 1, COLUMNS, infilePs );
	    if ( readT )
		for ( clI = 0; clI < readT; clI++ )
		{
		    putpixel( ( clI * 2 + 0), (lnI * 2 + 0) ,
			      colortabAb[ lineAb[ clI ] & 63 ] );
		    putpixel( ( clI * 2 + 0), (lnI * 2 + 1),
			      colortabAb[ lineAb[ clI ] & 63 ] );
		    putpixel( ( clI * 2 + 1), (lnI * 2 + 0),
			      colortabAb[ lineAb[ clI ] & 63 ] );
		    putpixel( ( clI * 2 + 1), (lnI * 2 + 1),
			      colortabAb[ lineAb[ clI ] & 63 ] );
		}
	}
	while ( !getch());
	closegraph();
    }
    return ( okF );
}