                RUN
V               EQU $D000
SID             EQU $D400
CIA1            EQU $DC00
CIA2            EQU $DD00
IRQVEC          EQU $314
TIMERCIA        EQU CIA2
RANDOM          EQU V+18
;
OLDIRQ          EQU $EA31
;
DATANF          EQU $1300
DATLEN          EQU $3A00
DATZIEL         EQU $4000
MUSICOBJ        EQU DATANF+DATLEN
MUSICOLEN       EQU $0E00
MUSCOZIEL       EQU $C000
MUSICSRC        EQU MUSICOBJ+MUSICOLEN
MUSICSLEN       EQU $0800
MUSCSZIEL       EQU $F000
ZSRAM           EQU DATZIEL
VRAM            EQU ZSRAM+$0800
SRAM            EQU VRAM+$0800
CRAM            EQU $D800
;
MUSICON         EQU MUSCOZIEL
MUSICOFF        EQU MUSCOZIEL+$0A  ;?
;
;KONST PRINTROUT
;
UPOS            EQU 650
DPOS            EQU 810
ZANZ            EQU 5
NPCOL           EQU 8
CLRSCR          EQU 0
CR              EQU 1
DNPRINT         EQU 2
UPPRINT         EQU 3
FROLLCHR        EQU 1400
ROLLANIZS       EQU ZSRAM+1528
NAMEPRPOS       EQU 560
SPACE           EQU 32
;
;KONST ZSANIROUT
;
ZSANIANZP       EQU 4
ZSANISPDP       EQU 10
VONCHR          EQU 159
AUFCHR          EQU 95
;
;KONST SPRITEMOVEROUTINE
;
SPRSPDPTR       EQU 6
SPRYPOS         EQU 95
SPRSTARTX       EQU 0
SPRENDEX        EQU 112
FSPRNR          EQU 64
FCLTHSPR        EQU 224
;
;VAR
;
ZPVARS          EQU $57       ;(FAC)
ZPA             EQU ZPVARS    ;*
ZPB             EQU ZPVARS+2  ;*
ZPC             EQU ZPVARS+4  ;*
ZPD             EQU ZPVARS+6  ;*
IZPA            EQU ZPVARS+8  ;*
IZPB            EQU ZPVARS+10 ;*
TEXTPTR         EQU ZPVARS+12 ;*
;
VARS            EQU 830
MYIRQVEC        EQU VARS      ;*
A               EQU VARS+2
B               EQU VARS+3
IA              EQU VARS+4
IB              EQU VARS+5
ZSANIANZC       EQU VARS+6
NPZEICHEN       EQU VARS+7
NPSPALTE        EQU VARS+8
NPOLDCHR        EQU VARS+9
NPFLG           EQU VARS+10
NPCTR           EQU VARS+11
SMOVEPTR        EQU VARS+12
SPRJOB          EQU VARS+13
SPRJOBCTR       EQU VARS+14
SPRSPDCTR       EQU VARS+15
SPRSTPCTR       EQU VARS+16
SPRJOBPTR       EQU VARS+17
ZSANISPDC       EQU VARS+18
MOMSPRITE       EQU VARS+19
;
;
                JMP START
;
ZWEIERPOT       DAT 1,2,4,8,16,32,64,128
;
START           LDA #0
                STA V+32
                STA V+33
                LDA V+17
                AND #255-16
                STA V+17
                JSR VARINIT
                JSR DATCOPY
                JSR SETVIC
                JSR SETSPRITE
;
;               SEI
;               LDA #IRQROUT<
;               LDY #IRQROUT>
;               STA IRQVEC
;               STY IRQVEC+1
;               CLI
                LDA #IRQROUT<
                LDY #IRQROUT>
                STA MYIRQVEC
                STY MYIRQVEC+1
                JSR MUSICON
;
                LDA #0
                STA 198
LOOP            JSR TEXTOUT
                LDA 198
                BEQ LOOP
                LDA #0
                STA 198
                JMP 64738
;
;
TEXTOUT         LDY #0
                LDA (TEXTPTR),Y
                JSR NPRINT
                BMI TEXTOUTA
                INC TEXTPTR
                BNE TEXTOUTX
                INC TEXTPTR+1
                RTS
TEXTOUTA        LDA #TEXT<
                LDY #TEXT>
                STA TEXTPTR
                STY TEXTPTR+1
TEXTOUTX        RTS
;
;
VARINIT         LDA #0
                STA ZSANIANZC
                STA NPSPALTE
                STA NPOLDCHR
                STA NPFLG
                STA NPCTR
                STA SPRJOBCTR
                LDA #2
                STA ZSANISPDC
                STA SPRJOBPTR
                LDA #2
                STA SPRSPDCTR
                LDA #TEXT<
                LDY #TEXT>
                STA TEXTPTR
                STY TEXTPTR+1
                RTS
;
;
DATCOPY         SEI
                LDA #MUSICOBJ>
                LDY #MUSCOZIEL>
                LDX #MUSICOLEN>
                JSR PCOPY
                LDA #MUSICSRC>
                LDY #MUSCSZIEL>
                LDX #MUSICSLEN>
                JSR PCOPY
                LDA #DATANF+DATLEN<
                LDY #DATANF+DATLEN>-1
                LDX #DATZIEL+DATLEN>-1
                STA ZPA
                STY ZPA+1
                STA ZPB
                STX ZPB+1
                LDY #0
DATCOPYA        LDA (ZPA),Y
                STA (ZPB),Y
                INY
                BNE DATCOPYA
                DEC ZPA+1
                DEC ZPB+1
                LDA ZPA+1
                CMP #DATANF>
                BCS DATCOPYA
                LDA #VRAM+1024>
                LDY #CRAM>
                LDX #4
                JSR PCOPY
                CLI
                RTS
;
;
SETVIC          LDA CIA2
                AND #252
                ORA #%00000010
                STA CIA2
                LDA #%00100000
                STA V+24
                LDA #0
                STA V+21
                LDA V+17
                ORA #16
                STA V+17
                RTS
;
;
SETSPRITE       LDA #0
                STA V+23
                STA V+27
                STA V+29
                STA V+38
                LDA #1
                STA V+28
                LDA #10
                STA V+37
                LDX #15
SETSPRA         LDA SPRPOSDAT,X
                STA V,X
                DEX
                BPL SETSPRA
                LDX #7
SETSPRB         LDA SPRCOLDAT,X
                STA V+39,X
                DEX
                BPL SETSPRB
                LDX #7
                LDY #FCLTHSPR+7
SETSPRC         TYA
                STA VRAM+$03F8,X
                DEY
                DEX
                BPL SETSPRC
                LDA #%00011110
                STA V+16
                LDA #254
                STA V+21
                RTS
;
;
PCOPY           STA ZPA+1
                STY ZPB+1
                LDY #0
                STY ZPA
                STY ZPB
PCOPYA          LDA (ZPA),Y
                STA (ZPB),Y
                INY
                BNE PCOPYA
                INC ZPA+1
                INC ZPB+1
                DEX
                BNE PCOPYA
                RTS
;
;
;----------NIPPON ROUTINEN ------
;
;
IRQROUT         JSR ZSANI
                JSR MOVESPR
                JMP OLDIRQ
;
;
ZSANI           DEC ZSANISPDC
                BNE ZSANIX
                LDA #ZSANISPDP
                STA ZSANISPDC
                LDA #AUFCHR
                JSR CHRADR
                STY IZPB
                STA IZPB+1
                LDA ZSANIANZC
                ASL
                ASL
                CLC
                ADC #VONCHR
                JSR CHRADR
                STY IZPA
                STA IZPA+1
                JSR COPYCHAR
                INC ZSANIANZC
                LDA ZSANIANZC
                CMP #ZSANIANZP
                BCC ZSANIX
                LDA #0
                STA ZSANIANZC
ZSANIX          RTS
;
CHRADR          LDY #0
                STY IA
                LDY #3
CHRADRA         ASL
                ROL IA
                DEY
                BNE CHRADRA
                TAY
                LDA IA
                CLC
                ADC #ZSRAM>
                RTS
;
COPYCHAR        LDY #31        ;COPIEREN
COPYCHARA       LDA (IZPA),Y
                STA (IZPB),Y
                DEY
                BPL COPYCHARA
                RTS
;
;
MOVESPR         DEC SPRSPDCTR
                BNE MOVESPRX
                LDA #SPRSPDPTR
                STA SPRSPDCTR
                LDA SPRJOBCTR
                BNE MOVESPRB
                INC SPRJOBPTR
                LDY SPRJOBPTR
                LDA JOBCTRDAT,Y
                STA SPRJOBCTR
                LDA SPRSTPDAT,Y
                STA SPRSTPCTR
                LDA JOBPTRDAT,Y
                STA SPRJOB
MOVESPRB        LDA SPRJOB
                AND #7
                ASL
                TAY
                LDA MEJOBDAT,Y
                STA MOVESPRJM+1
                LDA MEJOBDAT+1,Y
                STA MOVESPRJM+2
                LDX #0
MOVESPRJM       JSR MEJOB0
MOVESPRX        RTS
;
JOBCTRDAT       DAT 93,4,100,1
SPRSTPDAT       DAT 0,1,0,0
JOBPTRDAT       DAT 3,4,3,5
;
MEJOBDAT        DAT MEJOB0,MEJOB1,MEJOB2,MEJOB3,MEJOB4,MEJOB5
;
MEJOB0          LDY #0
                DAT $2C
;
MEJOB1          LDY #1
                DAT $2C
;
MEJOB2          LDY #2
                DAT $2C
;
MEJOB3          LDY #3
                DEC SPRJOBCTR
                LDA #2
                JSR SMOVE
                BCC MEJOB3A
                LDA #5
                STA SPRJOB
                LDA #2
                STA SPRJOBCTR
                LDA #254
                AND V+21
                STA V+21
                RTS
;
MEJOB3A         LDA SPRJOBCTR
MEJOB3B         LSR
                BCS MEJOB3X
                LDA VRAM+$03F8
                EOR #1
                STA VRAM+$03F8
MEJOB3X         RTS
;
;
MEJOB4          DEC SPRSTPCTR
                BNE MEJOB4X
                LDA #20
                STA SPRSTPCTR
                DEC SPRJOBCTR
                LDA VRAM+$03F8
                PHA
                AND #%00000110
                LSR
                TAY
                PLA
                AND #%11111000
                ORA MEJOB4DAT,Y
                STA VRAM+$03F8
MEJOB4X         LDA SPRSTPCTR
                JMP MEJOB3B
;
MEJOB4DAT       DAT 6,4,0,2
;
;
MEJOB5          LDA V+16
                AND #254
                STA V+16
                LDA #SPRSTARTX
                STA V
                LDA RANDOM
                AND #31
                CMP #20
                BCC MEJOB5A
                AND #15
MEJOB5A         TAY
                STA MOMSPRITE
                ASL
                ASL
                ASL
                ADC #FSPRNR
                ORA #6
                STA VRAM+$03F8
                LDA MNSCOLDAT,Y
                STA V+39
                LDA V+21
                ORA #1
                STA V+21
                LDA #0
                STA SPRJOBCTR
                LDA #1
                STA SPRSPDCTR
                LDA #255
                STA SPRJOBPTR
                JSR NAMEPR
                RTS
;
;
NPRINT          STA NPZEICHEN
                TXA
                PHA
                TYA
                PHA
                LDA NPZEICHEN
                AND #127
                CMP #4
                BCS NPRINTC
                ASL
                TAX
                LDA NPDAT,X
                STA NPRINTA+1
                LDA NPDAT+1,X
                STA NPRINTA+2
NPRINTA         JSR $FFFF
                JMP NPRINTX
;
NPDAT           DAT NPRINT1,NPRINT2,NPRINT3,NPRINT4
;
NPRINTC         LDX NPSPALTE
                CPX #21
                BCC NPRINTCA
                JSR NPRINT2
NPRINTCA        LDA NPZEICHEN
                AND #63
NPRINTCB        STA VRAM+DPOS,X
                LDA #NPCOL
NPRINTCC        STA CRAM+DPOS,X
                INC NPSPALTE
NPRINTX         PLA
                TAY
                PLA
                TAX
                LDA NPZEICHEN
                STA NPOLDCHR
                RTS
;
;
NPRINT1         LDA NPOLDCHR
                AND #63
                BEQ NPRINT1X
                LDA A
                PHA
                LDA #ZANZ
                STA A
NPRINT1A        JSR NPRINT2
                DEC A
                BNE NPRINT1A
                PLA
                STA A
NPRINT1X        RTS
;
;
NPRINT2         LDA #30
                JSR LTIMER
                LDX #20
                LDA NPFLG
                BNE NPRINT2A
                JSR NPRINT21
                JMP NPRINT2B
NPRINT2A        JSR NPRINT22
NPRINT2B        JSR NPRINT23
                LDX #0
                STX NPSPALTE
                RTS
;
NPRINT21        LDA VRAM+UPOS+40,X
                STA VRAM+UPOS,X
                LDA VRAM+UPOS+80,X
                STA VRAM+UPOS+40,X
                LDA VRAM+UPOS+120,X
                STA VRAM+UPOS+80,X
                LDA VRAM+UPOS+160,X
                STA VRAM+UPOS+120,X
                LDA #32
                STA VRAM+UPOS+160,X
                DEX
                BPL NPRINT21
                INC NPCTR
                RTS
;
NPRINT22        LDA VRAM+DPOS-40,X
                STA VRAM+DPOS,X
                LDA VRAM+DPOS-80,X
                STA VRAM+DPOS-40,X
                LDA VRAM+DPOS-120,X
                STA VRAM+DPOS-80,X
                LDA VRAM+DPOS-160,X
                STA VRAM+DPOS-120,X
                LDA #32
                STA VRAM+DPOS-160,X
                DEX
                BPL NPRINT22
                DEC NPCTR
                RTS
;
;
NPRINT23        LDX #3
NPRINT23F       LDA ZPC,X
                PHA
                DEX
                BPL NPRINT23F
                LDA NPCTR
                BMI NPRINT23A
                CMP #4
                BCC NPRINT23B
                LDA #0
                DAT $2C
NPRINT23A       LDA #3
                STA NPCTR
NPRINT23B       ASL
                TAX
                LDA NP23DAT,X
                STA ZPC
                LDA NP23DAT+1,X
                STA ZPC+1
                LDA #ZSRAM+FROLLCHR<
                STA ZPD
                LDA #ZSRAM+FROLLCHR>
                STA ZPD+1
;
                LDY #127
NPRINT23C       LDA (ZPC),Y
                STA (ZPD),Y
                DEY
                BPL NPRINT23C
                LDX #0
NPRINT23D       PLA
                STA ZPC,X
                INX
                CPX #4
                BCC NPRINT23D
                RTS
;
NP23DAT         DAT ROLLANIZS,ROLLANIZS+$80,ROLLANIZS+$100,ROLLANIZS+$180
;
;
NPRINT3         LDA #0
                STA NPFLG
                LDA #VRAM+DPOS<
                LDY #VRAM+DPOS>
                LDX #CRAM+DPOS>
                BNE NPRINT4A
;
NPRINT4         LDA #1
                STA NPFLG
                LDA #VRAM+UPOS<
                LDY #VRAM+UPOS>
                LDX #CRAM+UPOS>
NPRINT4A        STA NPRINTCB+1
                STY NPRINTCB+2
                STA NPRINTCC+1
                STX NPRINTCC+2
                RTS
;
;
STIMER          STA TIMERCIA+5
                LDA #255
                STA TIMERCIA+4
                LDA #%00001001
                STA TIMERCIA+14
STIMERA         LDA TIMERCIA+14
                AND #1
                BNE STIMERA
                STA TIMERCIA+14
                RTS
;
LTIMER          STA TIMERCIA+6
                LDA #0
                STA TIMERCIA+7
                LDA #255
                STA TIMERCIA+4
                STA TIMERCIA+5
                LDA #%01001001
                STA TIMERCIA+15
                LDA #%00000001
                STA TIMERCIA+14
LTIMERB         LDA TIMERCIA+15
                AND #1
                BNE LTIMERB
                STA TIMERCIA+15
                STA TIMERCIA+14
                RTS
;
;
SMOVE           STA SMOVEPTR
                LDA SMOVEDATA,Y
                STA SMOVEB+1
                LDA SMOVEDATB,Y
                STA SMOVEB+2
                TXA
                TAY
                ASL
                TAX
SMOVEB          JSR $FFFF
                PHP
                TYA
                TAX
                PLP
                RTS
;
SMOVEDATA       DAT SMOVE1<,SMOVE2<,SMOVE3<,SMOVE4<
SMOVEDATB       DAT SMOVE1>,SMOVE2>,SMOVE3>,SMOVE4>
;
;
;
SMOVE1          LDA V+1,X
                SEC
                SBC SMOVEPTR
                BCC SMOVE1X
                STA V+1,X
                CLC
                RTS
SMOVE1X         SEC
                RTS
;
SMOVE2          LDA V+1,X
                CLC
                ADC SMOVEPTR
                CMP #190
                BCS SMOVE1X
                STA V+1,X
                CLC
                RTS
;
SMOVE3          LDA V,X
                SEC
                SBC SMOVEPTR
                STA SMOVEPTR
                BCS SMOVE3X
                LDA V+16
                AND ZWEIERPOT,Y
                BEQ SMOVE1X
SMOVE3A         LDA V+16
                EOR ZWEIERPOT,Y
                STA V+16
SMOVE3X         LDA SMOVEPTR
                STA V,X
                CLC
                RTS
;
SMOVE4          LDA V+16
                AND ZWEIERPOT,Y
                BNE SMOVE4A
                LDA V,X
                CLC
                ADC SMOVEPTR
                STA SMOVEPTR
                BCS SMOVE3A
                STA V,X
                RTS
SMOVE4A         LDA V,X
                CLC
                ADC SMOVEPTR
                CMP #SPRENDEX
                BCS SMOVE1X
                STA V,X
                RTS
;
;
NAMEPR          LDX #39
NAMEPRA         LDA #SPACE
                STA VRAM+NAMEPRPOS,X
                DEX
                BPL NAMEPRA
                LDA #SPRNAMDAT<
                LDY #SPRNAMDAT>
                STA IZPA
                STY IZPA+1
                LDX MOMSPRITE
                LDY #255
NAMEPRD         INY
                DEX
                BMI NAMEPRF
NAMEPRE         LDA (IZPA),Y
                BEQ NAMEPRD
                INY
                BNE NAMEPRE
NAMEPRF         LDA (IZPA),Y
                TAX
                INY
NAMEPRG         LDA (IZPA),Y
                BEQ NAMEPRH
                AND #63
                STA VRAM+NAMEPRPOS,X
                INY
                INX
                BNE NAMEPRG
NAMEPRH         RTS
;
SPRNAMDAT       DAT 15 'FLEDERMAUS' 0
                DAT 17 'SPINNE' 0
                DAT 18 'OGER' 0
                DAT 16 'SCHLANGE' 0
                DAT 18 'KOPF' 0
                DAT 19 'UBA' 0
                DAT 16 'BEHEMOTH' 0
                DAT 17 'MAGMAN' 0
                DAT 18 'TENGU' 0
                DAT 18 'WANI' 0
                DAT 13 'SCHWARZE WOLKE' 0
                DAT 17 'DRACHE' 0
                DAT 18 'BUSHI' 0
                DAT 18 'NINJA' 0
                DAT 17 'MOENCH' 0
                DAT 18 'BAUER' 0
                DAT 18 'ETWAS' 0
                DAT 15 'PHILOSOPH' 0
                DAT 18 'WACHE' 0
                DAT 17 'GHEISHA' 0
;
;
;
MNSCOLDAT       DAT 12,11,9,5,8,14,11,2
                DAT 15,14,0,2,11,6,9,3
                DAT 0,9,1,4,0,0,0,0
;
SPRPOSDAT       DAT 0,SPRYPOS  ;MONSTER
                DAT 44,177     ;JACKE
                DAT 44,180     ;TRAEGER
                DAT 44,180     ;GUERTEL
                DAT 44,195     ;HOSE
                DAT 140,223    ;ICON1
                DAT 176,223    ;ICON2
                DAT 212,223    ;ICON3
;
SPRCOLDAT       DAT 0
                DAT 8
                DAT 15
                DAT 0
                DAT 12
                DAT 7
                DAT 12
                DAT 9
;
;
;
TEXT            DAT '    KONNICHI-WA !' 1
                DAT 1
                DAT '    WILLKOMMEN IN' 1
                DAT 1
                DAT '     N I P P O N.' 1
                DAT 1
                DAT 'SIE WERFEN GERADE' 1
                DAT 'EINEN BLICK AUF DIE' 1
                DAT 'GEHEIMNISVOLLE WELT' 1
                DAT 'DER G[TTER JAPANS.' 1
                DAT 'ES FING ALLES IN' 1
                DAT 'EINEM ALTEN BUCHLADEN' 1
                DAT 'AN. DORT ENTDECKTEN' 1
                DAT 'SIE SCHRIFTEN UND' 1
                DAT 'LANDKARTEN, DIE VON' 1
                DAT 'EINER FREMDEN WELT' 1
                DAT 'ERZ@HLTEN. DIESE' 1
                DAT 'GESCHICHTEN BEEIN-' 1
                DAT 'DRUCKTEN SIE SO SEHR,' 1
                DAT 'DA^ SIE SICH NICHTS' 1
                DAT 'SEHNLICHER W]NSCHTEN,' 1
                DAT 'ALS AUF DIESE WELT ZU' 1
                DAT 'GELANGEN. DOCH WIE' 1
                DAT 'K[NNTE EIN SOLCHER' 1
                DAT 'WUNSCH SICH ERF]LLEN?' 1
                DAT 'PL[TZLICH ]BER-' 1
                DAT 'SCHLAGEN SICH DIE' 1
                DAT 'EREIGNISSE...' 1
                DAT 1
                DAT 'ZWEI MYSTERI[SE' 1
                DAT 'STATUEN ZIEHEN SIE IN' 1
                DAT 'IHREN BANN UND SIE' 1
                DAT 'ERWACHEN IN EINER' 1
                DAT 'SELTSAMEN UMGEBUNG.' 1
                DAT 'SIE SEHEN UNBEKANNTE' 1
                DAT 'FL]SSE, W@LDER UND' 1
                DAT 'BERGE.' 1
                DAT 'MACHEN SIE SICH AUF' 1
                DAT 'DEN WEG, UND' 1
                DAT 'ERFORSCHEN SIE DIE' 1
                DAT 'GEHEIMNISSE DER WELT' 1
                DAT 'DER URALTEN G[TTER' 1
                DAT 'JAPANS. WER K[NNTE' 1
                DAT 'IHNEN DEN WEG' 1
                DAT 'VERSTELLEN ? NUR EIN' 1
                DAT 'EISERNER WILLE VERMAG' 1
                DAT 'ALLEN GEFAHREN ZU' 1
                DAT 'TROTZEN, OHNE DAS' 1
                DAT 'ZIEL AUS DEM AUGE ZU' 1
                DAT 'VERLIEREN. VERSUCHEN' 1
                DAT 'IHR GL]CK, SIE WERDEN' 1
                DAT 'BEREITS ERWARTET...' 1
                DAT 1
                DAT 1
                DAT 1
                DAT 1
                DAT 'NEU IM' 1
                DAT 'MARKT & TECHNIK' 1
                DAT 'VERLAG:' 1
                DAT 1
                DAT '     N I P P O N :' 1
                DAT '    DAS  ULTIMATIVE' 1
                DAT '      ROLLENSPIEL' 1
                DAT 1
                DAT 'F]R C64/C128 MIT' 1
                DAT 'EINEM FLOPPYLAUFWERK.' 1
                DAT 'LIEFERBAR AB MAI 1988' 1
                DAT 'BEI IHREM BUCH-' 1
                DAT 'H@NDLER, IN COMPUTER-' 1
                DAT 'FACHGESCH@FTEN ODER' 1
                DAT 'IN DEN FACHABTEI-' 1
                DAT 'LUNGEN DER WAREN-' 1
                DAT 'H@USER.' 1
                DAT 1
                DAT 'DM 49,-' 1
                DAT '(SFR 44,-/[S 490,-)' 1
                DAT '(UNVERBINDLICHE' 1
                DAT 'PREISEMPFEHLUNG)' 1
                DAT 1 1 1 1 1 129

