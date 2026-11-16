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
 * Version	:  1.000 17.07.1991	RH	startup			    *
 ****************************************************************************/

#include <stdio.h>
#include <stdlib.h>
#include <conio.h>
#include <alloc.h>
#include <graphics.h>

#include "system.h"
#include "defs.h"

#define BGIPATH "c:\\compiler\\borlandc\\bgi"
#define COLUMNS 320
#define LINES   512
#define BUFSIZE COLUMNS


BYTE
    colortabAb[ 64 ] =
    {
	BLUE,		/* Wasser */
	BROWN,		/* Berge */
	LIGHTGREEN,	/* Land */
	DARKGRAY,	/* Huegel */
	WHITE,		/* Winterland */
	LIGHTGRAY,	/* Winterberge */
	CYAN,		/* Sumpf */
	GREEN,		/* Baum */
	GREEN,		/* Palme */
	CYAN,		/* Bruecke w */
	CYAN,		/* Bruecke s */
	RED,		/* Fuji lo */
	RED,		/* Fuji ro */
	RED,		/* Fuji lu */
	RED,		/* Fuji ru */
	BLUE,		/* Wasser u */
	BLUE,		/* Wasser l */
	BLUE,		/* Wasser r */
	LIGHTRED,	/* Feuer */
	LIGHTRED,	/* Feuer o */
	LIGHTRED,	/* Feuer u */
	LIGHTRED,	/* Feuer l */
	LIGHTRED,	/* Feuer r */
	LIGHTRED,	/* Feuer lo */
	LIGHTRED,	/* Feuer ro */
	LIGHTRED,	/* Feuer lu */
	LIGHTRED,	/* Feuer ru */
	GREEN,		/* Wald u */
	GREEN,		/* Wald lo */
	GREEN,		/* Wald ro */
	GREEN,		/* Wald lu */
	GREEN,		/* Wald ru */
	GREEN,		/* Wald o */
	GREEN,		/* Wald li */
	GREEN,		/* Wald re */
	GREEN,		/* Wald */
	GREEN,		/* Palme b */
	BLACK,		/* Pass s */
	BLACK,		/* Pass w */
	BLACK,		/* Pass ro */
	BLACK,		/* Pass lo */
	BLACK,		/* Pass lu */
	BLACK,		/* Pass ru*/
	RED,		/* Schiff */
	RED,		/* Schaedel */
	MAGENTA,	/* Burg lo */
	MAGENTA,	/* Burg ro */
	MAGENTA,	/* Burg lu */
	MAGENTA,	/* Burg lu */
	RED,		/* Fuji */
	RED,		/* Fuji */
	MAGENTA,	/* Castle l */
	MAGENTA,	/* Castle r */
	MAGENTA,	/* Schrein */
	MAGENTA,	/* Temple */
	MAGENTA,	/* Cave */
	MAGENTA,	/* Hermitage */
	MAGENTA,	/* Town l */
	MAGENTA,	/* Town r */
	MAGENTA,	/* Village */
	YELLOW,		/* Zeittor l */
	YELLOW,		/* Zeittor r */
	BLACK,		/* Void */
	BLACK		/* Schatten */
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


    printf("\n\rZeigt die NIPPON Gesamtkarte als 640*480 Bitmap.");
    printf("\n\r Aufruf SHOWMAP mapfile \n\r");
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
		    putpixel( LINES - lnI - 1 + 50, clI + 50,
			      colortabAb[ lineAb[ clI ] & 63 ] );
	}
	while ( !getch());
	closegraph();
    }
    return ( okF );
}