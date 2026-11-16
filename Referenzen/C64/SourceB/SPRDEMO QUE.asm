                RUN
;
V               EQU $D000
CR              EQU $D800
CIA1            EQU $DC00
CIA2            EQU $DD00
;
CLRSCR          EQU $E544
TASTATUR        EQU $EA87
OLDIRQOUT       EQU $EA81
;
IRQVEC          EQU $0314
OLDIRQ          EQU $EA31
;
TXTPTR          EQU $F9
ZPA             EQU $FB
ZPB             EQU $FD
A               EQU $FF
;
DEMOART         EQU 833
IRQNR           EQU 834
ANICTRA         EQU 835
ANICTRB         EQU 836
SPROR           EQU 837
ANIFLG          EQU 838
IRQFARBE        EQU 839
TXTCTR          EQU 840
SEN1            EQU 841
SEN2            EQU 842
SEN3            EQU 843
SENFLG          EQU 844
TXTTMR          EQU 845
;
IRQZEILEA       EQU 0
IRQZEILEB       EQU 90
IRQZEILEC       EQU 170
FSTSPRSHP       EQU 64
FSTICNSHP       EQU 224
ANITIMEA        EQU 6
ANITIMEB        EQU 40
;
;
DATAANF         EQU $0E00
;
ZS              EQU $4000
VR              EQU $4800
SPRITES         EQU $5000
ICONS           EQU $7800
;
                JSR INTRO
                LDA #0
                STA V+32
                STA V+33
                STA DEMOART
                STA IRQNR
                STA SPROR
                STA ANIFLG
                STA IRQFARBE
                STA SENFLG
                STA TXTTMR
                LDA #255
                STA TXTCTR
                LDA #ANITIMEA
                STA ANICTRA
                LDA #ANITIMEB
                STA ANICTRB
;
                JSR DATACOPY
                JSR SETSCREEN
                JSR SPRINIT
                JSR IRQINIT
                JSR FARBWAHL
                JSR TEXTOUT
;
LOOP            JSR WAIT
                CPX #' '
                BNE LOOPA
                INC DEMOART
                LDA #1
                STA ANICTRB
LOOPA           CPX #'S'
                BNE LOOPB
                LDA ANIFLG
                EOR #1
                STA ANIFLG
LOOPB           CPX #'F'
                BNE LOOPC
                INC IRQFARBE
                JSR FARBWAHL
LOOPC           CPX #'Q'
                BNE LOOPX
                JSR IRQQUIT
                JMP VICQUIT
LOOPX           LDX #0
LOOPXA          JSR $EEB3
                DEY
                BNE LOOPXA
                LDA #0
                STA 198
                BEQ LOOP
;
;
WAIT            LDA 198
                BEQ WAIT
                LDX 631
                LDA #0
                STA 198
                RTS
;
PFILL           STY ZPA+1
                LDY #0
                STY ZPA
PFILLA          STA (ZPA),Y
                INY
                BNE PFILLA
                INC ZPA+1
                DEX
                BNE PFILLA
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
INTRO           LDX #0
INTROA          LDA INTRODAT,X
                BEQ INTROX
                JSR $FFD2
                INX
                BNE INTROA
INTROX          JMP WAIT
;
INTRODAT        DAT 147 14 8
                DAT 'nIPPON sPRITES dEMO'13
                DAT '---------------------------------------' 13 13
                DAT 'f....fARBWAHL hINTERGRUND' 13 13
                DAT 's....sTART/sTOP aNIMATION' 13 13
                DAT 'lEER fIGUREN/iCON wECHSEL' 13 13
                DAT 'q....qUIT' 13 13 13
                DAT 'bELIEBIGE tASTE ZUM sTART' 0
;
;
FARBWAHL        LDA IRQFARBE
                AND #15
                TAY
                LDA FARBE,Y
FWIN            LDY #39
FARBWAHLA       STA CR+960,Y
                DEY
                BPL FARBWAHLA
                RTS
;
FARBE           DAT 1,0,1,0,0,0,1,0,0,1,0,0,0,0,0,0
;
IRQINIT         SEI
                LDA #IRQROUT<
                LDY #IRQROUT>
                STA IRQVEC
                STY IRQVEC+1
                LDA #127
                STA CIA1+13
                LDA CIA1+13
                LDA #%10000001
                STA V+26
                LDA V+25
                STA V+25
                LDA V+17
                AND #127
                STA V+17
                LDA #IRQZEILEA
                STA V+18
                CLI
                RTS
;
IRQQUIT         SEI
                LDA #OLDIRQ<
                LDY #OLDIRQ>
                STA IRQVEC
                STY IRQVEC+1
                LDA #0
                STA V+26
                LDA V+25
                LDA #129
                STA CIA1+13
                CLI
                RTS
;
IRQROUT         LDA V+25
                STA V+25
                LDA IRQNR
                ASL
                ASL
                ASL
                TAX
                ASL
                ASL
                ASL
                CLC
                ADC #FSTSPRSHP
                STA A
                LDY #0
;
                LDA DEMOART
                LSR
                BCS IRQB
;
IRQA            LDA SPRCOLDAT,X
                STA V+39,Y
                LDA A
                ORA SPROR
                STA VR+$03F8,Y
                LDA A
                CLC
                ADC #8
                STA A
                INX
                INY
                CPY #8
                BCC IRQA
                LDA IRQFARBE
                STA V+32
                STA V+33
                LDA #255
                STA V+28
                BNE IRQOUT
;
;
IRQB            LDA ICNCOLDAT,X
                STA V+39,Y
                TXA
                CLC
                ADC #FSTICNSHP
                STA VR+$03F8,Y
                INX
                INY
                CPY #8
                BCC IRQB
                LDA #0
                STA V+28
                LDA IRQFARBE
                STA V+32
                STA V+33
;
IRQOUT          JSR ANI
                LDX IRQNR
                LDA SEN1,X
                STA V+21
                LDY #15
                LDA IRQYDAT,X
IRQOUTA         STA V,Y
                DEY
                DEY
                BPL IRQOUTA
                INX
                CPX #3
                BCC IRQOUTB
                LDX #0
IRQOUTB         STX IRQNR
                LDA IRQZDAT,X
                STA V+18
                JMP OLDIRQ
;
IRQZDAT         DAT IRQZEILEA,IRQZEILEB,IRQZEILEC
IRQYDAT         DAT 70,130,200
;
;
ANI             LDA IRQNR
                BNE ANIX
                DEC ANICTRA
                BNE ANIX
                LDA #ANITIMEA
                STA ANICTRA
                JSR SPRANIA
                JSR TXTBLNK
                DEC ANICTRB
                BNE ANIX
                LDA #ANITIMEB
                STA ANICTRB
                JSR SPRANIB
                JSR TEXTOUT
ANIX            RTS
;
;
SPRANIA         LDA ANIFLG
                BNE SPRANIAX
                LDA SPROR
                EOR #1
                STA SPROR
SPRANIAX        RTS
;
;
SPRANIB         LDA ANIFLG
                BNE SPRANIBX
                LDA SPROR
                CLC
                ADC #2
                CMP #8
                BCC SPRANIBA
                AND #1
SPRANIBA        STA SPROR
SPRANIBX        RTS
;
;
TXTBLNK         DEC TXTTMR
                BPL TXTBLNKX
                LDA #3
                STA TXTTMR
                LDA #255
                STA SEN1
                STA SEN2
                LDA #15
                STA SEN3
                LDA SENFLG
                BEQ TXTBLNKD
                LDA TXTCTR
                CMP #16
                BCC TXTBLNKA
                SBC #16
                LDX #2
                BNE TXTBLNKC
TXTBLNKA        CMP #8
                BCC TXTBLNKB
                SBC #8
                LDX #1
                BNE TXTBLNKC
TXTBLNKB        LDX #0
TXTBLNKC        TAY
                LDA ZWEIERPOT,Y
                AND SEN1,X
                STA SEN1,X
TXTBLNKD        LDA SENFLG
                EOR #1
                STA SENFLG
TXTBLNKX        RTS
;
ZWEIERPOT       DAT 254,253,251,247,239,223,191,127
;
;
TEXTOUT         LDX #39
TEXTOUTA        LDA #' '
                STA VR+960,X
                DEX
                BPL TEXTOUTA
                INC TXTCTR
                LDA TXTCTR
                CMP #20
                BCC TEXTOUTAA
                LDA #0
                STA TXTCTR
TEXTOUTAA       LDA DEMOART
                LSR
                BCS TEXTOUTB
                LDA #SPRNAMDAT<
                LDY #SPRNAMDAT>
                BNE TEXTOUTC
TEXTOUTB        LDA #ICNNAMDAT<
                LDY #ICNNAMDAT>
TEXTOUTC        STA TXTPTR
                STY TXTPTR+1
                LDX TXTCTR
                LDY #255
TEXTOUTD        INY
                DEX
                BMI TEXTOUTF
TEXTOUTE        LDA (TXTPTR),Y
                BEQ TEXTOUTD
                INY
                BNE TEXTOUTE
TEXTOUTF        LDA (TXTPTR),Y
                TAX
                INY
TEXTOUTG        LDA (TXTPTR),Y
                BEQ TEXTOUTH
                AND #63
                STA VR+960,X
                INY
                INX
                BNE TEXTOUTG
TEXTOUTH        RTS
;
;
SPRINIT         LDA #45
                LDX #0
SPRINITA        STA V,X
                CLC
                ADC #35
                INX
                INX
                CPX #16
                BCC SPRINITA
                LDA #%10000000
                STA V+16
                LDA #0
                STA V+23
                STA V+26
                STA V+29
                STA V+38
                LDA #10
                STA V+37
                LDA #255
                STA SEN1
                STA SEN2
                LDA #15
                STA SEN3
                RTS
;
;
DATACOPY        LDA #DATAANF>
                LDY #SPRITES>
                LDX #48
                JMP PCOPY
;
;
SETSCREEN       SEI
                LDA 1
                PHA
                AND #251
                STA 1
                LDA #$D000>
                LDY #ZS>
                LDX #8
                JSR PCOPY
                PLA
                STA 1
                CLI
                LDA CIA2
                AND #%11111100
                ORA #%00000010
                STA CIA2
                LDA #%00100000
                STA V+24
                LDA #VR>
                STA 648
                JSR CLRSCR
                RTS
;
;
VICQUIT         LDA #0
                STA V+21
                LDA CIA2
                ORA #3
                STA CIA2
                LDA #%00010101
                STA V+24
                LDA #4
                STA 648
                JMP CLRSCR
;
;
ICNCOLDAT       DAT 10,9,1,12,10,7,13,9
                DAT 10,10,2,14,2,7,8,10
                DAT 5,8,10,7,0,0,0,0
;
SPRCOLDAT       DAT 12,11,9,5,8,14,11,2
                DAT 15,14,0,2,11,6,9,3
                DAT 0,9,1,4,0,0,0,0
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
ICNNAMDAT       DAT 17 'ANGRIFF' 0
                DAT 18 'GEHEN' 0
                DAT 16 'SPRECHEN' 0
                DAT 10 'AUSRUESTUNG WECHSELN' 0
                DAT 17 'STATUS' 0
                DAT 15 'MEDITIEREN' 0
                DAT 16 'PROGRAMM' 0
                DAT 10 'ZAUBERSPRUCH LERNEN' 0
                DAT 17 'ZAUBERN' 0
                DAT 16 'SCHWIMMEN' 0
                DAT 13 'TELEPORTIEREN' 0
                DAT 18 'ESSEN' 0
                DAT 14 'INFRAVISION' 0
                DAT 14 'GOLD SAMMELN' 0
                DAT 18 'ZEIT' 0
                DAT 16 'BENUTZEN' 0
                DAT 17 'SUCHEN' 0
                DAT 16 'SCHLAFEN' 0
                DAT 15 'VERSTECKEN' 0
                DAT 17 'OEFFNEN' 0

