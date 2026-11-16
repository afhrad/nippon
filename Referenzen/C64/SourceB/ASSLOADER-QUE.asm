;
                RUN $0340
;
V               EQU $D000
SID             EQU $D400
CIA1            EQU $DC00
CIA2            EQU $DD00
TALK            EQU $FFB4
SECTALK         EQU $FF96
UNTALK          EQU $FFAB
IECIN           EQU $FFA5
;
ZPA             EQU $FB
ZPB             EQU $FD
;
;
                LDA #8
                STA $BA
                JSR $FFB1   ;LISTEN
                LDA #15+$60
                STA $B9
                JSR $FF93   ;SECLISTEN
                LDX #0
MWLP            LDA MWDAT,X
                JSR $FFA8
                INX
                CPX #7
                BCC MWLP
                JSR $FFAE
;
;
                SEI
                LDA 1
                PHA
                AND #%11111011
                STA 1
                LDA #0
                LDY #$D800>
                LDX #$C000>
                STA ZPA
                STY ZPA+1
                STA ZPB
                STX ZPB+1
                LDX #8
                LDY #0
ZSLP            LDA (ZPA),Y
                STA (ZPB),Y
                INY
                BNE ZSLP
                INC ZPA+1
                INC ZPB+1
                DEX
                BNE ZSLP
;
                PLA
                STA 1
                CLI
;
                LDA #0
                STA V+32
                STA V+33
                LDA CIA2
                AND #252
                STA CIA2
                LDA #%00100000
                STA V+24
;
                LDA #$C8
                STA 648
                LDA #13
                STA 646
                LDA #128
                STA 650
;
                JSR $E544
;
                LDX #8
                LDY #1
                JSR $FFBA
                LDA #3
                LDX #NAME<
                LDY #NAME>
                JSR $FFBD
                LDA #0
                JSR $FF90
                LDA #0
                JSR $FFD5
;
;
                LDX #0
LP              LDA STRING,X
                STA 631,X
                BEQ LPX
                INX
                BNE LP
LPX             STX 198
                JMP 2073
;
NAME            DAT 'ASS'
STRING          DAT '$0400N' 13 147 0
MWDAT           DAT 'M-W' 7 28 1 80

