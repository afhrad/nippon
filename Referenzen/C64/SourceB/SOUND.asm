                ORG $C000
;
V               EQU $D000
SID             EQU $D400
CIA1            EQU $DC00
CIA2            EQU $DD00
RANDOM          EQU SID+27
;
;---------------------------------
PD              EQU $C800 ;PROG-VARIABLE
IA              EQU PD+64
IB              EQU IA+1
SHAPE           EQU PD+128
INITFLG         EQU PD+129
;------------------
IRQVEC          EQU $0314
;---------------------------------
VOLUME          EQU SID+24
STYP            EQU PD
SADRLO          EQU PD+1
SADRHI          EQU PD+2
VOL             EQU PD+3
SCTR1           EQU PD+5
SCTR2           EQU PD+6
SCTR3           EQU PD+7
SSID            EQU PD+24
SNDCTR          EQU PD+31
;
;--------------------
;
                JMP IRQON
;
IRQOFF          SEI
                LDA #$EA31<
                LDY #$EA31>
                STA IRQVEC
                STY IRQVEC+1
                LDA #0
                STA V+26
                LDA #1
                STA CIA1+14
                LDA #129
                STA CIA1+13
                LDA #0
                STA $D418
                CLI
                RTS
;
IRQON           SEI
                LDA #IRQROUT<
                LDY #IRQROUT>
                STA IRQVEC
                STY IRQVEC+1
                LDA #0
                STA CIA1+14
                LDA #127
                STA CIA1+13
                LDA #%10000001
                STA V+26
                LDA #160
                STA V+18
                LDA V+17
                AND #127
                STA V+17
                LDA #255
                STA STYP
                STA STYP+32
                STA SNDCTR
                STA SNDCTR+32
                LDA #129
                STA SID+18
                LDA #$23
                STA SID+19
                STA SID+20
                LDA #15
                STA VOL
                CLI
                RTS
;
;
;
IRQROUT         LDA V+25
                STA V+25
                LDA #5
                STA V+32
                JSR SOUND
                LDA #0
                STA V+32
                JMP $EA31
;
;
;
SOUND           LDX #0
                DAT $2C
SOUNDA          LDX #32
                LDA STYP,X
                BMI SOUNDB
                CMP #127
                BEQ SOUNDB
                JSR SOUNDEXE
SOUNDB          DEX
                BMI SOUNDA
                JSR SHIPSND
                JMP SOUNDCOPY
;
;
;
SHIPSND         DEC SHPSNDCTR
                BNE SHIPSNDX
                LDA #10
                STA SHPSNDCTR
                LDA RANDOM
                AND #15
                CMP SHPSNDDAT
                BCS SHIPSNDA
                DEC SHPSNDDAT
                JMP SHIPSNDB
SHIPSNDA        INC SHPSNDDAT
SHIPSNDB        LDA SHPSNDDAT
                CLC
                ADC #32
                STA SID+15
SHIPSNDX        RTS
SHPSNDCTR       DAT 1
SHPSNDDAT       DAT 7
;
;
;
;
SOUNDCOPY       LDA #128
                LDY INITFLG
                BNE SNDCOPYE
                LDY SHAPE
                CPY #1
                BNE SNDCOPYE
                LDA #0
SNDCOPYE        ORA VOL
                STA VOLUME
                LDA #0
                DAT $2C
SNDCOPYA        LDA #32
                LDY #7
                STY IA
                TAX
                BNE SNDCOPYB
                TAY
SNDCOPYB        LDA STYP,X
                BMI SNDCOPYD
SNDCOPYC        LDA SSID,X
                STA SID,Y
                INX
                INY
                DEC IA
                BNE SNDCOPYC
SNDCOPYD        CPX #32
                BCC SNDCOPYA
                RTS
;
SOUNDEXE        LDY SNDCTR,X
                BPL SOUNDJMP
                ASL
                TAY
                LDA SOUNDDAT,Y
                STA SADRLO,X
                LDA SOUNDDAT+1,Y
                STA SADRHI,X
SOUNDJMP        TXA
                BNE SOUNDJMPA
                TAY
                DEC SNDCTR,X
                JMP (SADRLO)
SOUNDJMPA       LDY #7
                DEC SNDCTR,X
                JMP (SADRLO+32)
;
SOUNDDAT        DAT SND0,SND1,SND2,SND3,SND4,SND5,SND6,SND7,SND8,SND9,SND10
                DAT SND11,SND12,SND13
;
;
SND0            BMI SND0ON  ;HIEB
                BNE SND0X
                JMP SNDOFF
SND0ON          JSR SNDSET
                LDA RANDOM
                AND #7
                ADC #8
                STA SSID+1,X
SND0X           RTS
;
SND1            BMI SND1ON   ;KLING
                BNE SND1X
                JMP SNDOFF
SND1ON          JSR SNDSET
                LDA RANDOM
                AND #15
                ADC #16
                STA SSID+1,X
SND1X           RTS
;
SND2            BMI SND2ON  ;SHUR.SCHUSS
                BEQ SND2A
                RTS
SND2ON          LDA #7
                STA SCTR1,X
                JSR SNDSET
SND2A           DEC SCTR1,X
                BNE SND2B
                JMP SNDOFF
SND2B           LDA #1
                STA SNDCTR,X
                LDA SSID+1,X
                CLC
                ADC #4
                STA SSID+1,X
                RTS
;
;
SND3            BMI SND3ON   ;PFEIL
                BEQ SND3A
                RTS
SND3ON          JMP SNDSET
SND3A           INC SNDCTR,X
                DEC SSID+1,X
                LDA SSID+1,X
                CMP #12
                BCS SND3X
                JMP SNDOFF
SND3X           RTS
;
;
SND4            BMI SND4ON   ;KLIMPERN
                BEQ SND4A
                RTS
SND4ON          JSR SNDSET
                LDA #8
                STA SCTR1,X
SND4A           DEC SCTR1,X
                BNE SND4B
                JMP SNDOFF
SND4B           LDA #5
                STA SNDCTR,X
SND4C           LDA RANDOM
                AND #15
                CMP #11
                BCC SND4D
                LSR
SND4D           CMP SCTR2,X
                BEQ SND4C
                STA SCTR2,X
                ASL
                TAY
                LDA SND4DAT,Y
                STA SSID+0,X
                LDA SND4DAT+1,Y
                STA SSID+1,X
                RTS
SND4DAT         DAT 17167,21629,25721,34334,19269,22915,28871,32487
                DAT 38539,43258,45830
;
;
SND5            BMI SND5ON    ;CAST
                BEQ SND5A
                RTS
SND5ON          JSR SNDSET
                LDA #0
                STA VOL
                STA SCTR1,X
                LDA #1
                STA SCTR2,X
SND5A           INC SNDCTR,X
                LDA SCTR2,X
                BEQ SND5BA
                INC SCTR1,X
                LDA SCTR1,X
                CMP #6
                BCS SND5AB
                ASL
                ASL
                ADC #50
                STA IA
                LDA RANDOM
                AND #15
                EOR IA
                STA SSID+1,X
                LDA #$11
                STA SSID+4,X
                RTS
SND5AB          LDA #0
                STA SCTR1,X
                LDA #$10
                STA SSID+4,X
                INC VOL
                LDA VOL
                CMP #16
                BCS SND5BON
                RTS
SND5BON         LDA #0
                STA SID+4,Y
                STA SCTR2,X
                LDA #43
                STA SSID+1,X
                LDA #$81
                STA SSID+4,X
                LDA #$09
                STA SSID+5,X
                STA SSID+6,X
                DEC VOL
SND5BA          DEC SSID+1,X
                LDA SSID+1,X
                CMP #10
                BCS SND5X
                JMP SNDOFF
SND5X           RTS
;
;
SND6            BMI SND6ON   ;GATE
                BEQ SND6A
                RTS
SND6ON          JSR SNDSET
                LDA #20
                STA SCTR1,X
SND6A           LDA #5
                STA SNDCTR,X
                DEC SCTR1,X
                BEQ SND6BON
                LDA SSID+0,X
                EOR #32
                STA SSID+0,X
                RTS
SND6BON         JSR SNDOFF
                LDA #0
                STA SID+4,Y
                LDA #10
                STA STYP,X
                LDA #255
                STA SNDCTR,X
                RTS
;
;
SND7            BMI SND7ON     ;SCHRITT
                BEQ SND7A
                RTS
SND7ON          JSR SNDSET
                LDA #3
                STA SCTR1,X
                RTS
SND7A           DEC SCTR1,X
                BNE SND7B
                JMP SNDOFF
SND7B           LDA #5
                STA IA
                LDA #4
SND7BIN         STA SNDCTR,X
                LDA SCTR1,X
                CMP #2
                BEQ SND7C
                LDA IA
                STA SSID+1,X
                LDA #$81
                STA SSID+4,X
                RTS
SND7C           LDA #0
                STA SID+4,Y
                STA SSID+4,X
                RTS
;
;
SND8            BMI SND8ON  ;FLUEGEL
                BEQ SND8A
                RTS
SND8ON          JSR SNDSET
                LDA #11
                STA SCTR1,X
                RTS
SND8A           LDA SCTR1,X
                BPL SND8AB
                JMP SNDOFF
SND8AB          LDA #2
                STA SNDCTR,X
                DEC SCTR1,X
                BNE SND8AA
                LDA #30
                STA SNDCTR,X
                LDA #$80
                STA SID+4,Y
                STA SSID+4,X
                RTS
SND8AA          LDA #2
                STA SNDCTR,X
                INC SSID+1,X
                RTS
;
;
SND9            BMI SND9ON  ;GONG
                BNE SND9X
                JSR SNDOFF
                LDA #0
                STA SID+4+7
                LDA #255
                STA STYP+32
                STA SNDCTR+32
                RTS
SND9ON          JSR SNDSET
                LDX #7
SND9ONA         LDA SND9DAT,X
                STA SSID+32,X
                DEX
                BPL SND9ONA
                LDA #127
                STA STYP+32
SND9X           RTS
SND9DAT         DAT $98,$08,0,0,$11,$0A,0,50
;
;
SND10           BMI SND10ON     ;KEY
                BEQ SND10A
                RTS
SND10ON         JMP SND7ON
SND10A          DEC SCTR1,X
                BNE SND10B
                JMP SNDOFF
SND10B          LDA #30
                STA IA
                LDA #2
                JMP SND7BIN
;
;
SND11           BMI SND11ON ;EXPLOSION
                BNE SND11X
                JMP SNDOFF
SND11ON         JSR SNDSET
SND11X          RTS
;
;
SND12           BMI SND12ON
                BEQ SND12A
                RTS
SND12ON         JSR SNDSET
                LDA #0
                STA SCTR1,X
                RTS
SND12A          INC SNDCTR,X
                INC SCTR1,X
                BNE SND12AA
                JMP SNDOFF
SND12AA         LDA SCTR1,X
                CMP #64
                BNE SND12AB
                DEC SSID+4,X
SND12AB         LSR
                PHP
                LDY #0
                STY IA
                LDY #5
SND12AC         ASL
                ROL IA
                DEY
                BNE SND12AC
                STA SSID,X
                LDA IA
                PLP
                BCS SND12B
                ADC #$4E
                BNE SND12C
SND12B          ADC #$51
SND12C          STA SSID+1,X
                RTS
;
;
SND13           BMI SND13ON ;FLOETE
                BEQ SND13A
                RTS
SND13ON         JSR SNDSET
                LDA #255
                STA SCTR2,X
SND13A          LDA SSID+4,X
                LSR
                BCS SND13C
                INC SCTR2,X
                LDA SCTR2,X
                ASL
                ASL
                TAY
                LDA SND13DAT+0,Y
                STA SSID+0,X
                LDA SND13DAT+1,Y
                STA SSID+1,X
                LDA SND13DAT+2,Y
                STA SNDCTR,X
                LDA SND13DAT+3,Y
                BMI SND13B
                STA SCTR1,X
                INC SSID+4,X
                RTS
SND13B          JMP SNDOFF
SND13C          DEC SSID+4,X
                LDA SCTR1,X
                STA SNDCTR,X
                RTS
;
SND13DAT        DAT 223,39,6,6
                DAT 223,39,6,9
                DAT 134,35,3,3
                DAT 165,31,3,3
                DAT 223,29,3,3
                DAT 156,26,3,3
                DAT 181,23,3,3
                DAT 239,19,6,6
                DAT 239,19,6,6
                DAT 239,19,6,6
                DAT 0,0,0,255
;
;
SNDOFF          LDA SSID+4,X
                AND #254
                STA SID+4,Y
                LDA #255
                STA STYP,X
                STA SNDCTR,X
                RTS
;
;
SNDSET          STX IB
                LDA STYP,X
                ASL
                ASL
                ASL
                TAY
                LDA #8
                STA IA
SNDSETA         LDA SNDDAT,Y
                STA SSID,X
                INX
                INY
                DEC IA
                BNE SNDSETA
                LDX IB
                RTS
;
;
SNDDAT          DAT 0,0,0,0,129,$28,$08,20   ;HIEB
                DAT 100,0,0,0,21,$08,$08,20  ;KLING
                DAT 0,38,0,0,$11,$00,$F0,1   ;SHURIKEN
                DAT 0,37,0,0,$81,$0B,$09,1  ;PFEIL
                DAT 0,0,0,0,$11,$05,$45,5    ;KLIMPERN
                DAT 0,0,0,0,$10,$04,$C4,3    ;CAST
                DAT 0,4,10,1,$41,$D0,$F0,2    ;GATE
                DAT 0,6,0,0,$81,$01,$04,4    ;SCHRITTE
                DAT 0,15,0,0,$81,$A0,$F8,2    ;FLUEGEL
                DAT $B4,$08,0,0,$11,$0A,0,50 ;GONG
                DAT 0,44,0,0,$81,$03,$00,2   ;KEY
                DAT 144,1,0,0,$81,$08,$4A,10 ;EXPLOSION
                DAT 0,$4E,0,0,$21,$88,$8C,1  ;MAGFIELD
                DAT 0,0,0,0,$10,$64,$D6,5          ;FLOETE

