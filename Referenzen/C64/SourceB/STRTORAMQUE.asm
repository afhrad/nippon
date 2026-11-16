                ORG $C000
;------------------
CHRGET          EQU $0073
CHRGOT          EQU $0079
COMBYTE         EQU $E200
COMMA           EQU $AEFD
GETADR          EQU $B7F7
GETBYTE         EQU $B79E
GETVAR          EQU $B08B
INVAR           EQU $A9C2
CHKCOM          EQU $AEFD
FRMNUM          EQU $AD8A
FRMEVL          EQU $AD9E
FRESTR          EQU $B6A3
;
STRING          EQU $F8 ;*
ADRESSE         EQU $FA ;*
BUFFERPTR       EQU $FC ;*
ADR             EQU $FE
BUFFER          EQU $CF00
;
STRLAENGE       EQU 832
ZEILEN          EQU 833
LAENGE          EQU 834
;
;--------------------------------
; PARAMETER EINLESEN
;--------------------------------
;
                LDA #BUFFER<
                LDY #BUFFER>
                STA BUFFERPTR
                STY BUFFERPTR+1
                JSR GETSTRING
                STX STRING
                STY STRING+1
                STA STRLAENGE
                JSR GETADRESS
                STA ADRESSE
                STY ADRESSE+1
                STA ADR
                STY ADR+1
                JSR CHKCOM
                JSR GETVAR
                STA $49
                STY $4A
                LDA $0D
                BPL EXE
                LDX #$16
                JMP $A437
;
;---------------------------------
;STRING ZERLEGEN
;---------------------------------
;
EXE             LDA 1
                PHA
                LDA #$36
                STA 1
;
                LDA STRLAENGE
                BNE EXEA
                JMP EXIT
;
EXEA            LDY #0
EXEB            LDA (STRING),Y
                STA BUFFER,Y
                INY
                CPY STRLAENGE
                BCC EXEB
                LDA #' '
EXEC            STA BUFFER,Y
                INY
                BNE EXEC
                STY LAENGE
;
                LDA #4
                STA ZEILEN
EXED            LDX #21
                LDY #20
EXEE            LDA (BUFFERPTR),Y
                CMP #' '
                BNE EXEF
                DEX
                DEY
                BPL EXEE
;
EXEF            CPX #21
                BEQ EXEG
                LDA ZEILEN
                BEQ EXEG
                INY
                LDA ADR+1
                BEQ EXEFA
                LDA #78
                STA (ADRESSE),Y
EXEFA           DEY
                INX
EXEG            TYA
                BMI EXEI
                LDA ADR+1
                BEQ EXEI
EXEH            LDA (BUFFERPTR),Y
                EOR #105
                EOR #38
                STA (ADRESSE),Y
EXEHA           DEY
                BPL EXEH
;
EXEI            TXA
                CLC
                ADC LAENGE
                STA LAENGE
                TXA
                ADC ADRESSE
                STA ADRESSE
                BCC EXEJ
                INC ADRESSE+1
EXEJ            LDA BUFFERPTR
                CLC
                ADC #21
                STA BUFFERPTR
                BCC EXEK
                INC BUFFERPTR+1
EXEK            DEC ZEILEN
                BPL EXED
;
EXIT            LDA ADR+1
                BEQ EXITB
                LDY LAENGE
                DEY
                BMI EXITB
                LDA (ADR),Y
                ORA #128
                STA (ADR),Y
;
EXITB           PLA
                STA 1
                LDY ADRESSE
                LDA ADRESSE+1
                STY $63
                STA $62
                LDX #$90
                SEC
                JSR $BC49
                LDA $0E
                JMP INVAR
;
;
;---------------------------------
;
GETADRESS       JSR CHKCOM
                JSR FRMNUM
                JSR GETADR
                LDA $14
                LDY $15
                RTS
;
GETSTRING       JSR FRMEVL
                JSR FRESTR
                RTS

