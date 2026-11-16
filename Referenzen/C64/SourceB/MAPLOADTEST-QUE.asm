                ORG $1000
;------------------
V               EQU $D000 ;KONST 64
SID             EQU $D400
CIA1            EQU $DC00
CIA2            EQU $DD00
CRAM            EQU $D800
IRQVEC          EQU $0314
ERRORVEC        EQU $0300
BSOUTVEC        EQU $0326
IRQOUT          EQU $EA81
OLDIRQ          EQU $EA31
;------------------
;
SA              EQU $0500
;
SNDFLOPPY       EQU SA     ;DISKETTEN
NLOAD           EQU SA+$03 ;SPEZIAL-
NSAVE           EQU SA+$06 ;ROUTINEN
;IECIN          EQU SA+$09 ;FUER B-R
NIECOUT         EQU SA+$0C ;UND B-W
;UNTALK         EQU SA+$0F
;LISTEN         EQU SA+$12
;TALK           EQU SA+$15
NTRACK          EQU 905
NSECTOR         EQU 906
TOUTCTR         EQU SA+$01FE
IECDAT          EQU SA+$01FF
;------------------
;
WASSER          EQU 0
VOID            EQU 1
;
;------------------
;
XREG            EQU 176 ;ZWISCHENSP XREG
YREG            EQU 177 ;ZWISCHENSP YREG
IRQFLG          EQU 34  ;CTR IRQAUFRUF
ZPA             EQU $FA ;* 4 PAAR
ZPB             EQU $FC ;* ZEROPAGE
ZPC             EQU $FE ;* ADRESSEN
ZPD             EQU $F8 ;* NORMAL
A               EQU 820
B               EQU 821
C               EQU 822
D               EQU 823
ZPVARA          EQU 2
ZPVARB          EQU 13
;
IZPA            EQU $9F ;* INTERRUPT
IZPB            EQU $A1 ;ZEROPAGEADR.
IA              EQU 824
IB              EQU 825
;---------------------------------
LDPTR           EQU 900 ;X ODER Y LADEN
LDBYTECTR       EQU 901 ;GELADENE BYTES
EOMFLG          EQU 902
LDATRAM         EQU $A7 ;*ADR. LADERAM
;               EQU 905 ;
;               EQU 906 ;
;               EQU 907 ;
;               EQU 908 ;
;               EQU 909 ;
LDDIR           EQU 910 ;RICHTUNG OU/LR
LDSPALTE        EQU 911 ;MOM LADESPALTE
LDZEILE         EQU 912 ;MOM LADEZEILE
LDRAMPLO        EQU 913 ;LOBYTE SPEICHER
LDRAMPHI        EQU 914 ;HIBYTE SPEICHER
LDBLOKCTR       EQU 915 ;ANZ. GEL. BLOCK
;BYTES 916-921 ENTSPR. BELEGUNG
;FUER Y RICHTUNG (JE NACH LDPTR)
;---------------------------------
;
;
;
;
MAPCTR          EQU 930  ;HAUPTKARTEN
;X:0-31,0-127      ;POSITIONS UND
;Y:0-31,0-127      ;LADECTR
MAPCX32         EQU 930
MAPCY32         EQU 931
MAPCX128        EQU 932
MAPCY128        EQU 933
MAPSPALTE       EQU 934  ;Z/S MAPBLOECKE
MAPZEILE        EQU 935  ;AUF DISK
;
;
                JMP WALK
                JMP MITL
                JMP OHNEL
                JSR MITL
TASTENLP        LDA 198
                BEQ TASTENLP
                LDA #0
                STA 198
                LDA 631
                CMP #32
                BNE TASTENLPX
                JSR OHNEL
                JMP TASTENLP
TASTENLPX       RTS
MITL            LDX #5
TLP             LDA TDATA,X
                STA LDDIR,X
                LDA TDATB,X
                STA LDDIR+6,X
                LDA TDATC,X
                STA MAPCTR,X
                DEX
                BPL TLP
                LDA #0
                STA LDPTR
                STA EOMFLG
                STA LDBYTECTR
                STA LDATRAM
                STA LDATRAM+1
                STA NTRACK
                STA NSECTOR
OHNEL           JSR $E544
                JSR PRINTDAT
                JSR LOADMAP
                JSR PRINTDAT
                RTS
;
;
WALK            JSR MITL
WALKA           LDA 198
                BEQ WALKA
                LDA #0
                STA 198
                LDA 631
                CMP #' '
                BEQ WALKEXE
WALKB           CMP #'X'
                BNE WALKC
                RTS
;
WALKC           CMP #'@'
                BNE WALKD
                LDA #255
                STA MAPCY32
                SEC
                LDA MAPCY128
                SBC #32
                STA MAPCY128
                JMP WALKEXE
;
WALKD           CMP #'/'
                BNE WALKE
                LDA #32
                STA MAPCY32
                CLC
                LDA MAPCY128
                ADC #32
                STA MAPCY128
                JMP WALKEXE
;
WALKE           CMP #':'
                BNE WALKF
                LDA #255
                STA MAPCX32
                DEC MAPCX128
                JMP WALKEXE
;
WALKF           CMP #';'
                BNE WALKA
                LDA #32
                STA MAPCX32
                CLC
                LDA MAPCX128
                ADC #32
                STA MAPCX128
;
WALKEXE         LDA MAPCY128
                AND #127
                STA MAPCY128
                LDA MAPCX128
                AND #127
                STA MAPCX128
                JSR $E544
                JSR PRINTDAT
                JSR LOADMAP
                JSR PRINTDAT
                JMP WALKA
;
;
PRINTDAT        LDA #13
                JSR $FFD2
                JSR $FFD2
                LDY LDPTR
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                LDY LDBYTECTR
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                LDY LDATRAM
                LDA LDATRAM+1
                STY $63
                STA $62
                LDX #$90
                SEC
                JSR $BC49
                JSR $BDDD
                JSR $AB1E
                LDA #13
                JSR $FFD2
                LDX #0
PRINTDATA       LDA PRDAT,X
                BEQ PRINTDATB
                JSR $FFD2
                INX
                BNE PRINTDATA
;
PRINTDATB       LDX #0
                STX A
PRINTDATC       LDA LDDIR,X
                TAY
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                INC A
                LDX A
                CPX #6
                BNE PRINTDATC
;
                LDA #13
                JSR $FFD2
;
                LDX #0
                STX A
PRINTDATD       LDA LDDIR+6,X
                TAY
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                INC A
                LDX A
                CPX #6
                BNE PRINTDATD
                LDA #13
                JSR $FFD2
                LDX #0
PRINTDATE       LDA PRDATA,X
                BEQ PRINTDATF
                JSR $FFD2
                INX
                BNE PRINTDATE
PRINTDATF       LDX #0
                STX A
PRINTDATG       LDA MAPCTR,X
                TAY
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                INC A
                LDX A
                CPX #6
                BNE PRINTDATG
                LDA #13
                JSR $FFD2
                LDY NTRACK
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                LDY NSECTOR
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                LDA #13
                JSR $FFD2
                JSR $FFD2
                RTS
;
;
PRDAT           DAT 'DIR SPA ZEI RLO RHI BCT' 13 0
PRDATA          DAT 'X32 Y32 X128 Y128 MSP MZE' 13 0
;
TDATA           DAT 255,0,0,0,0,255
TDATB           DAT 255,0,0,0,0,255
TDATC           DAT 0,0,0,0,0,0
;
;
NUNTALK         LDA #'U'
                DAT $2C
NTALK           LDA #'T'
                DAT $2C
NIECIN          LDA #'I'
                DAT $2C
SONDERZ         LDA #'S'
                JSR $FFD2
                CLC
                RTS
;
;---------------------------------
;--- LADEROUTINEN HAUPTKARTE   ---
;---------------------------------
;
LOADMAP         JSR LDCTRCHK
                BCC LOADMAPA
                JSR SETLDPAR
LOADMAPA        JSR LDMAPEXE
                RTS
;
;---ABFRAGE LADECTR UND KORREKT.-
; KOMMT MIT DIRPTR IN XY, UND
; CARRY SET WENN LADEN ZURUECK
;
LDCTRCHK        LDX #1  ;FUER Y CTR
LDCTRCHKA       LDA MAPCX32,X
                BMI LDCTRCHKB  ;O/L
                CMP #32
                BCS LDCTRCHKC  ;U/R
                DEX
                BPL LDCTRCHKA
                CLC
                RTS
;
LDCTRCHKB       DEC MAPSPALTE,X
                LDY #0      ;PTR O/L
                LDA #31
                BNE LDCTRCHKD
LDCTRCHKC       INC MAPSPALTE,X
                LDY #1      ;PTR U/R
                LDA #0
LDCTRCHKD       STA MAPCX32,X
                TXA           ;ERGIBT
                BEQ LDCTRCHKX ;PTR AUF
                LDX #6        ;X ODER Y
LDCTRCHKX       SEC           ;LADEN
                RTS
;
;--- BERECHNEN DER LADEDATEN   ---
;       TRACK/SECTOR/RAM
;
SETLDPAR        LDA MAPZEILE  ;MOM.
                STA LDZEILE,X ;BLOCK
                LDA MAPSPALTE ;(0-639)
                STA LDSPALTE,X
                LDA MAPCX128  ;MOM.
                LSR           ;RAMBLOCK
                LSR           ;X (0-3)
                LSR
                LSR
                LSR
                STA LDRAMPLO,X;MOM.
                LDA MAPCY128  ;RAMBLOCK
                LSR           ;Y (0-3)
                LSR
                LSR
                LSR
                LSR
                STA LDRAMPHI,X
                TYA           ;XY VORZ.
                STA LDDIR,X   ;1->:0<-
;
                ASL
                STA A
                TXA
                AND #4
                CLC           ;Y=PTR AUF
                ADC A         ;KORREKTUR
                TAY           ;DATEN
                LDA #2
                STA A
SETLDPARA       LDA SETLDPDAT,Y;KORREKT.
                PHA            ;DATEN
                CLC
                ADC LDSPALTE,X
                STA LDSPALTE,X
                PLA
                CLC
                ADC LDRAMPLO,X
                BMI SETLDPARB
                CMP #4
                BCC SETLDPARC
                SBC #4
                DAT $2C
SETLDPARB       LDA #3
SETLDPARC       STA LDRAMPLO,X
                INX
                INY
                DEC A
                BNE SETLDPARA
                DEX
                DEX
;
                LDA #3
                STA LDBLOKCTR,X
                CPX LDPTR      ;GERADE
                BNE SETLDPARX  ;LADEN IN
                LDA LDBYTECTR  ;XRICHTG?
                BEQ SETLDPARX  ;NEIN
                LDA #0
                STA LDBYTECTR
                LDA EOMFLG
                BMI SETLDPARX
                JSR NUNTALK    ;ABBRUCH
;
SETLDPARX       RTS
;---
SETLDPDAT       DAT 255,0    ;LINKS
                DAT 2,0      ;RECHTS
                DAT 0,255    ;OBEN
                DAT 0,2      ;UNTEN
;
; --- 'STEP' LADEN HAUPTROUTINE---
;
LDMAPEXE        LDY #2
LDMAPEXEA       LDX LDPTR     ;LADEANF.
                LDA LDDIR,X   ;X ODER Y
                BPL LDMAPEXEC ;ABTESTEN
                TXA
                BEQ LDMAPEXEB
                LDA #0
                DAT $2C
LDMAPEXEB       LDA #6
                STA LDPTR
                DEY
                BNE LDMAPEXEA
                RTS
;
LDMAPEXEC       LDA LDBYTECTR
                BNE LDMAPEXEH
;
                LDA LDSPALTE,X;AUSERHALB
                CMP #20       ;MAPGEBIET
                BCS LDMAPEXDA ;JA, DANN
LDMAPEXD        LDA LDZEILE,X ;SODERZ.
                CMP #32
                BCC LDMAPEXEE
                LDA #WASSER
                DAT $2C
LDMAPEXDA       LDA #VOID
                STA NSECTOR
                LDA #255
                STA EOMFLG
                BNE LDMAPEXEG
;
LDMAPEXEE       LDA #0
                STA EOMFLG
                LDA LDZEILE,X ;BERECHNEN
                LDY #20       ;DES ZU
                JSR MULT8BIT  ;LADENDEN
                LDX LDPTR     ;BLOCKS=
                CLC           ;LDZEIL*20
                ADC LDSPALTE,X;+LDSPALTE
                TAX
                TYA
                ADC #0
                TAY
                JSR GETTUS
                STX NTRACK
                STY NSECTOR
LDMAPEXEF       JSR NTALK
                BCS LDMAPEXEF
;
LDMAPEXEG       LDX LDPTR
                LDA LDRAMPLO,X ;HOLEN
                TAY            ;DER RAM-
                LDA LMEXEDATA,Y;ADRESSE,
                STA LDATRAM    ;AN DIE
                LDA LDRAMPHI,X ;GELADEN
                TAY            ;WIRD
                LDA LMEXEDATB,Y
                STA LDATRAM+1
;
LDMAPEXEH       JSR LDMAPEXE1  ;16BYTES
                BCC LDMAPEXEX  ;LADEN
                LDX LDPTR
                DEC LDBLOKCTR,X
                LDA LDBLOKCTR,X
                BPL LDMAPEXEI
                STA LDDIR,X
LDMAPEXEX       RTS
;
LDMAPEXEI       TXA          ;NAECHSTEN
                BNE LDMAPEXEJ;BLOCK
                INX          ;ERRECHNEN
LDMAPEXEJ       INC LDRAMPLO,X
                LDA LDRAMPLO,X
                CMP #4
                BCC LDMAPEXEK
                LDA #0
                STA LDRAMPLO,X
LDMAPEXEK       LDY LDPTR
                LDA LDBLOKCTR,Y
                BEQ LDMAPEXEL
                INC LDSPALTE,X
                RTS
LDMAPEXEL       SEC
                LDA LDSPALTE,X
                SBC #3
                STA LDSPALTE,X
                RTS
;
;16 BYTES IN KARTE SCHREIBEN
;
LDMAPEXE1       LDY #0
                LDA EOMFLG
                BMI LDMEXE1B
;
LDMEXE1A        JSR NIECIN     ;VON BUS
;               STA (LDATRAM),Y
                INY
                CPY #16
                BNE LDMEXE1A
                BEQ LDMEXE1C
;
LDMEXE1B        JSR SONDERZ    ;SONDERZ.
;  EXE1BA       STA (LDATRAM),Y
                INY
                CPY #16
                BNE LDMEXE1B
;
LDMEXE1C        CLC
                LDA LDATRAM
                ADC #64
                STA LDATRAM
                BCC LDMEXE1D
                INC LDATRAM+1
LDMEXE1D        CLC
                LDA LDBYTECTR
                ADC #16
                STA LDBYTECTR
                RTS
;
;
LMEXEDATA       DAT $00,$10,$20,$30
LMEXEDATB       DAT $B0,$B4,$B8,$BC
;
;---TRACK UND SECTOR AUS BLOCKZAHL
;   ZW. 0 UND 682              ---
;
GETTUS          STX A    ;LO
                STY B    ;HI BLOCKZAHL
                LDX #0
GETTUSA         LDA B
                CMP GETTSDATB,X
                BCC GETTUSB
                BNE GETTUSC
                LDA A
                CMP GETTSDATA,X
                BCS GETTUSC
GETTUSB         INX
                CPX #3
                BNE GETTUSA
;
GETTUSC         SEC
                LDA A
                SBC GETTSDATA,X
                STA A
                LDA B
                SBC GETTSDATB,X
                STA B
                LDA GETTSDATD,X
                STA C
                LDA GETTSDATC,X
                TAX        ;=MIND. TRACK
                BEQ GETTUSX
;
GETTUSD         LDA B
                BNE GETTUSE
                LDA A
                CMP C
                BCC GETTUSX
GETTUSE         INX     ;TRACK:=TRACK+1
                SEC
                LDA A
                SBC C
                STA A
                BCS GETTUSD
                DEC B
                BPL GETTUSD
;
GETTUSX         TAY     ;SECTOR IN Y
                RTS     ;TRACK IN X
;
GETTSDATA       DAT 598<,490<,357<,0
GETTSDATB       DAT 598>,490>,357>,0
GETTSDATC       DAT 31,25,18,1
GETTSDATD       DAT 17,18,19,21
;
;
MULT8BIT        STA A         ;8BIT MULT
                STY B         ;A=FAKTOR1
                LDA #8        ;Y=FAKTOR2
                STA C         ;ERGEBNIS
                LDX #0        ;IN A/Y
                LDY #0
MULT8BITA       TXA
                ASL
                TAX
                TYA
                ROL
                TAY
                ASL A
                BCC MULT8BITB
                CLC
                TXA
                ADC B
                TAX
                TYA
                ADC #0
                TAY
MULT8BITB       DEC C
                BNE MULT8BITA
                TXA
                RTS

