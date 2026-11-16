;
;einleitungsroutinen
;
;
;
EINLMAP         EQU $B000
EINLCOL         EQU $E000
;
SCREENEND       EQU 200
ANFPOS          EQU 50
ENDEPOS         EQU 200
SPOS            EQU 221
;
;
;
;
                STA MAPSPALTE
;
                JSR EINIT
                JSR ESCREENON
                LDX #1
                JSR PLSPRANI
;
EMAIN           JSR WAITSTICK
                BEQ EMAIN
                STX PLRDIR
EMAININ         LDX PLRDIR
                JSR PLSPRANI
                TXA
                BEQ EMAINA
                CMP #2
                BCC EMAIN
                JSR EMOVE
                LDA FREECTR
                BNE EMAININ
                BEQ EMAIN
;
EMAINA          LDA PLRPOSX
                CMP #246
                BNE EMAIN
                LDA #0
                STA V1
                RTS
;
;
;
EMOVE           JSR POSCHK
                BCS EMOVEX
                LDX PLRDIR
                LDA PLRPOSX
                BNE EMOVEAC
                CPX #3
                BCC EMOVEAA
                LDA MAPSPALTE
                CMP #SCREENEND
                BCC EMOVEA
EMOVEAC         JMP SPRMOV
EMOVEA          INC MAPSPALTE
                BNE EMOVEB
EMOVEX          RTS
;
EMOVEAA         LDA MAPSPALTE
                BNE EMOVEAB
                JMP SPRMOV
EMOVEAB         DEC MAPSPALTE
;
EMOVEB          JSR GETSCRPTR
                LDA #7
                STA SCROLLFL
                LDX SHAPE
                BNE EMOVEC
                JSR SETVOICE1
;
EMOVEC          LDA #110
                SEC
                JSR MAINTIMER
                LDX PLRDIR
                JSR PLSPRANI
                JSR ESPRSCR
                LDA SCROLLFL
                CPX #3
                BCS EMOVED
                JSR EMOVELFT
                JMP EMOVEE
EMOVED          JSR EMOVERGT
EMOVEE          CLC
                JSR MAINTIMER
                LDA PLRDIR
                STA MAPMOVDIR
                DEC SCROLLFL
                BPL EMOVEC
                RTS
;
;
EMOVELFT        CMP #7
                BNE EMOVELFTE
                CPX MAPMOVDIR
                BEQ EMOVELFTA
                JSR ESCRPRINT
EMOVELFTA       LDA #0
                JSR SWSCREEN
EMOVELFTB       LDA MAPSPALTE
                PHA
                BEQ EMOVELFTC
                DEC MAPSPALTE
EMOVELFTC       JSR GETSCRPTR
                PLA
                STA MAPSPALTE
                LDA #7
                STA SCROLLFL
                RTS
;
EMOVELFTE       INC SCRBITS
                JMP SCRCOPY
;
;
EMOVERGT        TAY
                BNE EMOVERGTA
                LDA #7
                JMP SWSCREEN
;
EMOVERGTA       DEC SCRBITS
                JMP SCRCOPY
;
;
;
GETSCRPTR       LDA MAPSPALTE
                LDY #EINLMAP>
                STA COLPTR1+1
                STY COLPTR1+2
                LDA #0
                LDY NEXTVRAM
                STA COLPTR2+1
                STY COLPTR2+2
                RTS
;
GETCOLPTR       LDA MAPSPALTE
                LDY #EINLCOL>
                STA COLPTR1+1
                STY COLPTR1+2
                LDA #0
                LDY #CRAM>
                STA COLPTR2+1
                STY COLPTR2+2
                RTS
;
;
ESCREENON       JSR GETSCRPTR
                JSR ESCRPRINT
                LDA #7
                JMP SWSCREEN
;
;
ESCRPRINT       LDA #7
                STA SCROLLFL
ESCRPRA         JSR SCRCOPY
                DEC SCROLLFL
                BPL ESCRPRA
                RTS
;
;
SWSCREEN        PHA
                JSR GETCOLPTR
                LDA #0
                STA MAPSWFLG
SWSCREENA       LDA MAPSWFLG
                BEQ SWSCREENA
                LDA NEXTVRAM
                STA MOMVRAM
                PLA
                STA SCRBITS
                JSR COLCOPY
                LDA MOMVRAM
                CMP #VRAM1>
                BEQ SWSCREENB
                LDA #VRAM1>
                DAT $2C
SWSCREENB       LDA #VRAM2>
                STA NEXTVRAM
                RTS
;
;
;
SCRCOPY         LDY #2
                DAT $2C
COLCOPY         LDY #14
COLCOPYA        LDX #39
COLPTR1         LDA $FFFF,X
COLPTR2         STA $FFFF,X
                DEX
                BPL COLPTR1
                LDA COLPTR1+1
                CLC
                ADC #240
                STA COLPTR1+1
                BCC COLCOPYB
                INC COLPTR1+2
COLCOPYB        LDA COLPTR2+1
                CLC
                ADC #40
                STA COLPTR2+1
                BCC COLCOPYC
                INC COLPTR2+2
COLCOPYC        DEY
                BNE COLCOPYA
                RTS
;
;
;
SPRMOV          CPX #3
                BCC SPRMOVLFT
;
SPRMOVRGT       LDA PLRPOSX
                CMP #15
                BNE SPMOVRGTA
                RTS
SPMOVRGTA       INC PLRPOSX
                JMP SPRMVEXE
;
SPRMOVLFT       LDA PLRPOSX
                CMP #246
                BNE SPMOVLFTA
                RTS
SPMOVLFTA       DEC PLRPOSX
;
SPRMVEXE        LDA #7
                STA SCROLLFL
                LDX SHAPE
                BNE SPRMVEXEA
                JSR SETVOICE1
SPRMVEXEA       LDA #110
                SEC
                JSR MAINTIMER
                LDX PLRDIR
                JSR PLSPRANI
                LDY PLRDIR
                LDX #0
                LDA #1
                JSR SPRMOVE
                CLC
                JSR MAINTIMER
                DEC SCROLLFL
                BPL SPRMVEXEA
                RTS
;
;
;
ESPRSCR         TXA
                PHA
                LDA V1
                AND #2
                BEQ ESPRSCRX
                LDA PLRDIR
                EOR #1
                TAY
                LDA #1
                TAX
                JSR SPRMOVE
                BCC ESPRSCRX
                LDA #1
                STA V1
                LDA #SPOS
                STA SHIPPOS
ESPRSCRX        PLA
                TAX
                RTS
;
;
POSCHK          LDX PLRDIR
                LDA MAPSPALTE
                CLC
                ADC #18
                CLC
                ADC PLRPOSX
                STA B
                CLC
                ADC PCHKADCDT,X
                STA A
                LDX #0
POSCHKA         LDA POSCHKDTA,X
                BEQ POSCHKX
                CMP A
                BEQ POSCHKB
                INX
                BNE POSCHKA
POSCHKX         CLC
                RTS
;
POSCHKB         TXA
                ASL
                TAY
                LDA POSCHKDTB,Y
                STA POSCHKC+1
                LDA POSCHKDTB+1,Y
                STA POSCHKC+2
POSCHKC         JSR $FFFF
                RTS
;
PCHKADCDT       DAT 0,0,255,1
;
POSCHKDTA       DAT 109,110,221,222,160,0
POSCHKDTB       DAT MANON,SHIPON,SHIPON,MANON,MCSET
;
;
;
SHIPON          LDA SHAPE
                BEQ SHIPONA
                CLC
                RTS
SHIPONA         LDA A
                CMP SHIPPOS
                BEQ SHIPONB
                SEC
                RTS
SHIPONB         LDA #1
                STA SHAPE
                JSR PLRONSCR
                LDA #139
                STA V1+4
                LDX PLRDIR
                JSR PLSPRANI
                LDA #1
                STA V1
                CLC
                RTS
;
MANON           LDA SHAPE
                BNE MANONA
                CLC
                RTS
MANONA          LDA #0
                STA SHAPE
                LDA B
                STA SHIPPOS
                JSR PLRONSCR
                LDA V1+3
                STA V1+5
                LDA #133
                STA V1+4
                LDA #3
                STA V1
                LDX PLRDIR
                JSR PLSPRANI
                CLC
                RTS
;
MCSET           LDA PLRDIR
MCSETIN         CMP #3
                BNE MCSETA
                LDA #12
                LDY #11
                BNE MCSETB
MCSETA          LDA #11
                LDY #9
MCSETB          STA V+34
                STY V+35
                CLC
                RTS
;
;------------------------------
;
EINIT           LDA MAPSPALTE
                CMP #ANFPOS
                BNE EINITA
;
                LDA #0      ;ANFANG
                STA PLRPOSX
                JSR MCSETIN
                LDA #$AF
                STA V1+3
                LDA #%00000001
                STA V1
                JMP EINITB
;
EINITA          LDA #10     ;ENDE
                STA PLRPOSX
                LDA #3
                JSR MCSETIN
                LDA #$FF
                STA V1+3
                LDA #199
                STA V1+5    ;XP  SCHIFF
                LDA #139
                STA V1+6    ;YP  SCHIFF
                LDA #9
                STA V1+20   ;COL SCHIFF
                LDA #FSS+4  ;SHP SCHIFF
                STA V1+28
                LDA #%00000011
                STA V1
;
EINITB          LDA #$85
                STA V1+4
                LDA #%00000000
                STA V1+1
                LDA #FMS
                STA SHAPENR
                STA V1+27
                LDA #%00010000
                STA ZSMCFLG
                LDA #SPOS
                STA SHIPPOS
                LDA #3
                STA MAPMOVDIR
                RTS

