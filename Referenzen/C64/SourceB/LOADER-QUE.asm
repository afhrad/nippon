                ORG $0F00
                ORG $0400
;
V               EQU $D000
SID             EQU $D400
CIA1            EQU $DC00
TALK            EQU $FFB4
SECTALK         EQU $FF96
UNTALK          EQU $FFAB
IECIN           EQU $FFA5
;
ZPA             EQU $FB
ZPB             EQU $FD
;
;
;
                STX LOADDAT
LP              LDX #8
                LDY #1
                JSR $FFBA
                LDA #2
                LDX #LOADDAT<
                LDY #LOADDAT>
                JSR $FFBD
                LDA #0
                JSR $FFD5
;
                LDA LOADDAT
                CMP #'@'
                BNE LPA
                LDA 1
                PHA
                JSR $4700 ;PICCOPY
                JSR WAIT
                SEI
                PLA
                STA 1
                LDA #$31
                LDY #$EA
                STA $0314
                STY $0315
                LDX #$1C
                LDA #0
SNDLP           STA SID,X
                DEX
                BPL SNDLP
                CLI
                JMP LPIN
;
LPA             CMP #'A'
                BNE LPIN
                LDA V+17
                AND #%11101111
                STA V+17
                LDA #$36
                STA 1
                JSR $FD15
;
LPIN            INC LOADDAT
                LDA #8
                STA $BA
                JSR TALK
                LDA #15+$60
                STA $B9
                JSR SECTALK
                JSR IECIN
                PHA
LPB             JSR IECIN
                CMP #13
                BNE LPB
                JSR UNTALK
                PLA
                CMP #54
                BNE LP
                JSR $C000  ;DISKINIT
;
;--------------------- START PROG
;
                SEI
                LDA 1
                PHA
                AND #%11111100
                STA 1
                LDA #0
                LDX #$B0
                LDY #$D0
                STA ZPA
                STX ZPA+1
                STA ZPB
                STY ZPB+1
                LDX #16
                JSR COPY
                PLA
                STA 1
                CLI
                JMP $2400
;
;
WAIT            LDA CIA1
                AND #16
                BNE WAIT
                RTS
;
;
COPY            LDY #0
COPYA           LDA (ZPA),Y
                STA (ZPB),Y
                INY
                BNE COPYA
                INC ZPA+1
                INC ZPB+1
                DEX
                BNE COPYA
                RTS
;
LOADDAT         DAT '@*'

