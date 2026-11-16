                ORG $C000
;
;
V               EQU 53248
CIA1            EQU $DC00
CIA2            EQU $DD00
SID             EQU $D400
IRQVEC          EQU $314
;
TRACK           EQU 831
SECTOR          EQU 830
;
SNDFLOPPY       EQU $C800
TALK            EQU $C400
LISTEN          EQU $C403
BYTEIN          EQU $C406
BYTEOUT         EQU $C409
UNTALK          EQU $C40C
;
;
;
;
;
                JSR SNDFLOPPY
                JSR $E544
                INC V+32
                JSR WAIT
                DEC V+32
;
;---
;
                LDA #37
                LDY #3
                STA TRACK
                STY SECTOR
;
;
PRLOOP          LDX #20
                LDA #32
PRLOOPA         STA 1944,X
                DEX
                BPL PRLOOPA
                LDX #23
                LDY #0
                JSR $E50C
                LDY TRACK
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
                LDY SECTOR
                JSR $B3A2
                JSR $BDDD
                JSR $AB1E
;
                JSR LESEN
;               JSR SCHREIBEN
;
                LDA 198
                BNE EXIT
;
                DEC SECTOR
                BPL PRLOOP
                LDA #16
                STA SECTOR
                DEC TRACK
                LDA TRACK
                CMP #36
                BEQ EXIT
                JMP PRLOOP
;
LESEN           JSR TALK
                LDY #0
LESENA          JSR BYTEIN
                STA $0400,Y
                INY
                BNE LESENA
                RTS
;
SCHREIBEN       JSR LISTEN
                LDY #0
SCHREIBA        LDA $A000,Y
                JSR BYTEOUT
                INY
                BNE SCHREIBA
                RTS
;
EXIT            LDA #0
                STA 198
                JSR FLOPPYOFF
                RTS
;
WAIT            LDA 198
                BEQ WAIT
                LDA #0
                STA 198
                RTS
;
;
FLOPPYOFF       LDA #255
                STA TRACK
                JMP TALK

