                RUN
;
V               EQU $D000
SID             EQU $D400
CIA1            EQU $DC00
CIA2            EQU $DD00
OLDIRQ          EQU $EA31
IRQOUT          EQU $EA81
VICSET          EQU $FF5B
IRQPTR          EQU $0314
;
LOADER          EQU $0400
CR              EQU $D800
ZS              EQU $E000
VR              EQU $E800
SR              EQU $EC00
FLOADER         EQU $F800
FL              EQU $F86F
;
LOADERRAM       EQU $0F00
ZSRAM           EQU $1000
VRAM            EQU $1800
CRAM            EQU $1C00
SPRITERAM       EQU $2000
FLOADRAM        EQU $2200
;
ZPA             EQU $61
ZPB             EQU $63
;
SPALTE          EQU $65
SCRFLG          EQU $66
;
IRQWERT         EQU $E9
SHAPE           EQU 176
;
;
                JSR VICSET
;
                LDX #0
                STX ZPA
                STX ZPB
LDLP            LDA LOADERRAM,X
                STA LOADER,X
                INX
                BNE LDLP
;
                LDA #ZSRAM>
                STA ZPA+1
                LDA #ZS>
                STA ZPB+1
                LDX #12
                JSR COPY
;
                LDA #CR>
                STA ZPB+1
                LDX #4
                JSR COPY
;
                LDA #SR>
                STA ZPB+1
                LDX #2
                JSR COPY
;
                LDX #46
VICINIT         LDA VICDAT,X
                STA V,X
                DEX
                BPL VICINIT
;
                LDY #SHAPE+7
                LDX #7
SHAPELP         TYA
                STA VR+$03F8,X
                DEY
                DEX
                BPL SHAPELP
;
                LDA CIA2
                AND #252
                STA CIA2
                LDA #%10101001
                STA V+24
                LDA #255
                STA V+21
;
;
                SEI
                LDA #7
                STA SPALTE
                LDA #IRQROUT<
                LDY #IRQROUT>
                STA IRQPTR
                STY IRQPTR+1
                LDA CIA1+13
                LDA #127
                STA CIA1+13
                LDA #%10000001
                STA V+26
                LDA V+25
                STA V+25
                LDA #IRQWERT
                STA V+18
                LDA V+17
                AND #127
                STA V+17
;
                LDA #TEXTRAM<
                LDY #TEXTRAM>
                STA ZPA
                STY ZPA+1
                LDA #0
                STA SCRFLG
                CLI
;
                JSR STICKWAIT
                PHA
;
                SEI
                LDA #0
                STA V+26
                LDA #$81
                STA CIA1+13
                LDA #OLDIRQ<
                LDY #OLDIRQ>
                STA IRQPTR
                STY IRQPTR+1
                LDA #$C8
                STA V+22
                CLI
;
                PLA
                LSR
                BCS NRMLDMIT
                LSR
                LSR
                BCS NRMLDOHNE
                LDA #0
                STA ZPA
                STA ZPB
                LDA #$E0
                STA ZPA+1
                STA ZPB+1
                LDX #32
                JSR COPY
                LDA #FLOADRAM>
                STA ZPA+1
                LDA #FLOADER>
                STA ZPB+1
                LDX #4
                JSR COPY
                LDA #FL<
                LDY #FL>
                STA $0330
                STY $0331
                JSR ROMOFF
;
NRMLDOHNE       LDX #'A'
                DAT $2C
NRMLDMIT        LDX #'@'
                LDA V+17
                AND #255-16
                STA V+17
                LDA #0
                STA V+21
                JMP LOADER
;
;----------------------------
;
IRQROUT         LDA V+25
                STA V+25
;
                LDA SPALTE
                STA V+22
IRQROUTA        LDA V+18
                BNE IRQROUTA
                LDA #$C8
                STA V+22
                JSR SCROLL
                JMP $EA81
;
;
;
SCROLL          DEC SPALTE
                DEC SPALTE
                BPL SCROLLX
                JSR ROMOFF
                JSR SCRCPY
                LDA #7
                STA SPALTE
                JSR ROMON
SCROLLX         RTS
;
;
SCRCPY          LDX #0
SCRCPYA         LDA VR+921,X
                STA VR+920,X
                LDA VR+961,X
                STA VR+960,X
                INX
                CPX #39
                BNE SCRCPYA
;
                LDY #0
                LDA (ZPA),Y
                AND #63
                ASL
                ASL
                CLC
                ADC #108
                ORA SCRFLG
                STA VR+959
                ORA #2
                STA VR+999
;
                LDA SCRFLG
                BEQ SCRCPYB
                INC ZPA
                BNE SCRCPYC
                INC ZPA+1
SCRCPYC         LDA (ZPA),Y
                BPL SCRCPYD
                LDA #TEXTRAM<
                LDY #TEXTRAM>
                STA ZPA
                STY ZPA+1
                LDY #0
                LDA (ZPA),Y
SCRCPYD         LDA #0
                DAT $2C
SCRCPYB         LDA #1
                STA SCRFLG
                RTS
;
;
STICKWAIT       LDA CIA1
                AND #16
                BNE STICKWAIT
                LDA CIA1
                RTS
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
ROMOFF          LDA #%00110101
                DAT $2C
ROMON           LDA #%00110111
                STA 1
                RTS
;
VICDAT          DAT 146, 50,170, 50
                DAT 194, 50,146, 50
                DAT 170, 50,194, 50
                DAT 146, 50,170, 50
                DAT   0,$9B,$E9,  0
                DAT   0,255,$08,  0
                DAT $A9,  0,  0,  0
                DAT   0,  0,  0,  0
                DAT $0B,$0B,  0,  0
                DAT   0,  0,  0
                DAT   2,  2,  2,  7
                DAT   7,  7,  6,  6
;
;---------------------------------
;
TEXTRAM         DAT 'ZWEI JAHRE PROGRAMMIERARBEIT STECKEN IN NIPPON! '
                DAT 'KEINER KONNTE DAMALS AHNEN$ WELCHE DIMENSIONEN ES '
                DAT 'ANNEHMEN W]RDE! WIR WOLLEN HIERMIT EINIGE LEUTE NENNEN$ '
                DAT 'DIE AN DER ENTWICKLUNG MEHR ODER WENIGER "AN#TEIL GENOMMEN '
                DAT 'HABEN' 31 '  MARK "NA$ WIE WEIT SEID IHR ' 28 '#$ '
                DAT 'THORSTEN K! "DAS SCHAFFT IHR NIE#$ '
                DAT 'KARSTEN J! "DANKE F]R DEN COMMI#$ '
                DAT 'KERSTIN "SCHON WIEDER COMPUTERN ' 28 '#$ '
                DAT 'DAGMAR "F]R DIE FOTOS#$ '
                DAT 'SOWIE ELKE$ ANNETTE$ UTA$ UDO$ MARCUS J!$ FRANK$ HERBERT '
                DAT 'UND NORBERT!      '
                DAT 'NIPPON ENTSTAND UNTER MITHILFE VON MILAN ASS$ '
                DAT 'LITERWEISE FLENS$ LL$ HYPRA BASIC$ TAUSEND TASSEN TEE$ '
                DAT 'LEVEL$ '
                DAT 'GYROS UND CHEFSALAT$ KOALA PAINTER$ YOU TWO$ '
                DAT 'EIN$ ZWEI$ DREI!!! GANZ VIELE BLATT DRUCKERPAPIER$ '
                DAT 'GANDALF$ VIZAWRITE$ SCHLESWAG$ ZENITH Z EINHUNDERT'
                DAT 'ACHTUNDVIERZIG$ J!G! WATSON$ '
                DAT 'HI EDDI$ U!V!A!     '
                DAT 'NIPPON IST IN SIEBEN STUNDEN SPIELZEIT L[SBAR$ ALSO$ HAUT '
                DAT 'REIN!!!    '
                DAT 'BESUCHT UNS MAL IN FUNATABI "R!H!$ T!S!#$ '
                DAT 'ZWEITE ]BERARBEITETE AUFLAGE XIV!IV!MCMLXXXIX'
                DAT '                       '
                DAT 255

