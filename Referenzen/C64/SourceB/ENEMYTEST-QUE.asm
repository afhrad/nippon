                ORG $C000
;
SID             EQU $D400
RANDOM          EQU SID+27
CHKCOM          EQU $E200
;
;
ANZGEG          EQU 1   ;32
ANZSKL          EQU 4
ANZSTR          EQU 5
ANZFGT          EQU 100
;
;
GEGACDAT        EQU $C800
SHOTHIT         EQU $C820
;
PLRFELD         EQU $CC00
;
FLDPTR          EQU $FA
ZPA             EQU $FC
ZPB             EQU $FE
D               EQU 831
E               EQU 832
F               EQU 833
;
HITWERT         EQU 834
ACLWERT         EQU 835
WAFFE           EQU 836
GEGNER          EQU 837
;
CTRGEG          EQU 840
CTRSKL          EQU 841
CTRSTR          EQU 842
CTRFGT          EQU 843
;
;
;
                JSR CHKCOM
                STX WAFFE
                JSR CHKCOM  ;
                STX GEGNER  ;
                LDA #129
                STA SID+15
                STA SID+18
                LDA #15+128
                STA SID+24
                LDA #0
                LDX #PLRFELD<
                LDY #PLRFELD>
                STX FLDPTR
                STY FLDPTR+1
                STX ZPA
                STY ZPA+1
                LDX #4
                JSR FILL
;
                STA CTRGEG
                STA CTRSKL
                STA CTRSTR
                STA CTRFGT
                SEI
;
LOOP            JSR GETHIT
                INC CTRFGT
                LDA CTRFGT
                CMP #ANZFGT
                BCC LOOP
;
                LDA #0
                STA CTRFGT
                INC FLDPTR
                BNE LOOP1
                INC FLDPTR+1
LOOP1           INC CTRSTR
                LDA CTRSTR
                CMP #ANZSTR
                BCC LOOP
;
                LDA #0
                STA CTRSTR
                INC CTRSKL
                LDA CTRSKL
                CMP #ANZSKL
                BCC LOOP
;
                LDA #0
                STA CTRSKL
                INC CTRGEG
                LDA CTRGEG
                CMP #ANZGEG
                BCC LOOP
;
                CLI
;
                RTS
;
;
;
GETHIT          JSR CLCPLR
                JSR CLCGEG
                LDA RANDOM
                AND #15
                BEQ GETHITX
                CMP #15
                BEQ GETHITA
                LDA ACLWERT
                CMP HITWERT
                BCS GETHITX
GETHITA         LDY #0
                LDA (FLDPTR),Y
                CLC
                ADC #1
                STA (FLDPTR),Y
GETHITX         RTS
;
;
;
CLCPLR          LDX CTRSTR
                LDA STRDAT,X
                LDY WAFFE
                LDX CTRSKL
CLCPLRA         CLC
                ADC SHOTHIT,Y
                DEX
                BPL CLCPLRA
                STA E
                LSR E
                JSR GHRANDOM
                STA HITWERT
                RTS
;
;
;
CLCGEG          LDY GEGNER  ;CTRGEG
                LDA #0
                STA E
                LDA GEGACDAT,Y
                JSR GHRANDOM
                STA ACLWERT
                RTS
;
;
GHRANDOM        STA F
                LDX #255
                STX D
                LDX #8
GHRANDOMA       ASL
                BCS GHRANDOMB
                LSR D
                DEX
                BNE GHRANDOMA
GHRANDOMB       LDA RANDOM
                AND D
                CMP F
                BCC GHRANDOMC
                LDA F
GHRANDOMC       CMP E
                BCS GHRANDOMX
                LDA E
GHRANDOMX       RTS
;
;
;
FILL            LDY #0
FILLA           STA (ZPA),Y
                INY
                BNE FILLA
                INC ZPA+1
                DEX
                BNE FILLA
                RTS
;
;
STRDAT          DAT 10,20,30,40,48

