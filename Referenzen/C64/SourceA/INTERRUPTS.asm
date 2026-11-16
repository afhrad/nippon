;
; interruptroutinen
;
                JMP IRQSET
;
;
NMISET          SEI
                LDA #NMIROUT<
                LDY #NMIROUT>
                STA $FFFA
                STY $FFFB
                LDX #3
NMIINITA        LDA NMIDAT,X
                STA CIA2+4,X
                DEX
                BPL NMIINITA
                LDA #%10000010
                STA CIA2+13
                LDA #%01000001
                STA CIA2+15
                LDA #$00000001
                STA CIA2+14
                LDA CIA2+13
                CLI
                RTS
;
NMIDAT          DAT $42,$EF,$08,$00
;
;---
;
IRQSET          SEI
                LDA 1
                AND #%11111100
                ORA #1
                STA 1
                LDA #IRQROUT<
                LDY #IRQROUT>
                STA $FFFE
                STY $FFFF
                LDA CIA1+13
                LDA #127
                STA CIA1+13
                LDA #%10000001
                STA V+26
                LDA #0
                STA V+18
                LDA V+17
                AND #127
                STA V+17
                LDA V+25
                STA V+25
                LDA #IRQA<
                LDY #IRQA>
                STA IRQROUTA+1
                STY IRQROUTA+2
                LDA #15
                STA VOL
                RTS
;
;--- IRQROUTINE HAUPTKARTE
;
IRQROUT         PHA
                TXA
                PHA
                TYA
                PHA
                LDA #0
                STA V+21
IRQROUTA        JMP IRQA
;
;--- DISPLAY INTERRUPT
;
IRQB            NOP
                NOP
                NOP
                NOP
                NOP
                LDA #%00010111
                STA V+17
                LDA CIA2
                ORA #1
                STA CIA2
                LDA #%10011011
                STA V+24
                LDA #221
                STA V+18
                STA MAPSWFLG
                LDA #IRQC<
                LDY #IRQC>
                STA IRQROUTA+1
                STY IRQROUTA+2
                LDA #0
                STA V+28
                STA V+39
                STA V+40
                STA V+41
                STA V+42
                STA V+43
                STA V+44
                STA V+45
                STA V+46
                LDA V+30
                STA SPRKOLVAR
                LDX #7
IRQBA           LDA V2+3,X
                STA V,X
                LDA V2+11,X
                STA V+8,X
                LDA V2+27,X
                STA BLOCKPTR3,X
                DEX
                BPL IRQBA
                LDA V2+19
                STA V+39
                LDA V2+2
                STA V+27
                LDA V2+1
                STA V+16
                LDA #9
                STA V+37
                LDA #12
                STA V+38
                LDA #%00001000
                STA V+22
                LDA V2
                STA V+21
                JSR HITIRQ
                JSR ICONIRQ
IRQBB           LDA V+18
                CMP #$B0
                BCC IRQBB
                LDA V2+20
                STA V+40
                LDA V2+21
                STA V+41
                LDA V2+22
                STA V+42
                LDA V2+23
                STA V+43
                LDA V2+24
                STA V+44
                LDA V2+25
                STA V+45
                LDA V2+26
                STA V+46
                LDA #%00000110
                STA V+28
                LDA #%00001000
                STA V+23
                STA V+29
                JSR MEQUIPIRQ
                JSR ZSANI
                JMP IRQOUT
;
;--- SCROLLFELD INTERRUPT
;
IRQA            LDA SHOPFLG
                BMI IRQAX
;
IRQAA           LDA CIA2
                AND #252
                STA CIA2
                LDA #%00010000
                ORA SCRBITZ
                STA V+17
                LDA SCRBITS
                ORA ZSMCFLG
                STA V+22
                LDA MOMVRAM
                ASL
                ASL
                ORA #%00000011
                STA V+24
                LDA V+30
;
                LDA SPRSCRFLG
                BMI IRQAB
                EOR #1
                JSR SPRSCROLL
                LDA #255
                STA SPRSCRFLG
;
IRQAB           LDA #255
                STA V+28
                LDA MCA
                STA V+37
                LDA MCB
                STA V+38
                LDX #7
IRQASLP         LDA V1+3,X
                STA V,X
                LDA V1+11,X
                STA V+8,X
                LDA V1+19,X
                STA V+39,X
                LDA V1+27,X
                STA BLOCKPTR1,X
                STA BLOCKPTR2,X
                DEX
                BPL IRQASLP
                LDA V1+2
                STA V+27
                LDA V1+1
                STA V+16
                LDA V1
                STA V+21
                JSR ENEMY
                JSR SPRSHADE
IRQAX           JSR SOUND
                LDA #IRQWERT
                STA V+18
                LDA #IRQB<
                LDY #IRQB>
                STA IRQROUTA+1
                STY IRQROUTA+2
                JMP IRQOUT
;
; --- ICON INTERRUPT
;
IRQC            LDX #5
                LDA #0
                STA V+28
                STA V+23
                STA V+29
IRQCA           LDA V3+3,X
                STA V,X
                LDA V3+9,X
                STA V+6,X
                LDA V3+15,X
                STA V+39,X
                LDA V3+21,X
                STA BLOCKPTR3,X
                DEX
                BPL IRQCA
                LDA V3+2
                STA V+27
                LDA V3+1
                STA V+16
                LDA V3
                STA V+21
                LDA #0
                STA V+18
                LDA #IRQA<
                LDY #IRQA>
                STA IRQROUTA+1
                STY IRQROUTA+2
                JSR ZSANI
                JSR CASTIRQ
;
;INTERRUPT ENDE
;
IRQOUT          LDA V+25
                STA V+25
                PLA
                TAY
                PLA
                TAX
                PLA
                RTI
;--------------------------------
;--- IRQROUTINE ICONMODUS
;--------------------------------
ICONIRQ         LDA ICONFLG
                BEQ ICONIRQX
                BPL ICONIRQA
                LDA #0
                STA ICONFLG
                BEQ ICONIRQB
ICONIRQA        DEC ICONFLG
                BNE ICONIRQX
;
                LDA #30
                STA ICONFLG
                LDA CRAM+858
                AND #15
                BEQ ICONIRQB
                LDA #0
                DAT $2C
ICONIRQB        LDA #ICONGCOL
;
                LDX #4
ICONIRQC        STA CRAM+858,X
                STA CRAM+898,X
                STA CRAM+938,X
                DEX
                BPL ICONIRQC
ICONIRQX        RTS
;
;--- 'CAST' FLAKERN
;
CASTIRQ         LDA STYP
                CMP #5
                BEQ CASTIRQB
                LDA INFRAFLG
                BEQ CASTIRQC
                LDA #2
                BNE CASTIRQC
CASTIRQB        LDA MCB
                EOR #1
CASTIRQC        STA MCB
                RTS
;
;--- TREFFER FLAKERN
;
HITIRQ          LDA HITIRQFLG
                BEQ HITIRQX
                LDX #7
                STA IA
HITIRQA         ASL IA
                BCC HITIRQB
                JSR HITIRQ1
HITIRQB         DEX
                BPL HITIRQA
HITIRQX         RTS
;
HITIRQ1         INC V1+19,X
                LDA V1+19,X
                AND #15
                STA IB
                LDA SMCOL,X
                AND #15
                CMP IB
                BNE HITIRQ1X
                LDA ZWEIERPOT,X
                EOR #255
                AND HITIRQFLG
                STA HITIRQFLG
HITIRQ1X        RTS
;
;--- MAGISCHE WAFFE FLAKERN
;
MEQUIPIRQ       LDA MEQUIPFLG
                BEQ MEQUIPIA
                INC V2+19+1
                INC V2+19+2
MEQUIPIA        LDA V2+27+3
                EOR #3
                STA V2+27+3
                INC V2+19+3
                RTS
;
;--- NMI ROUTINE FUER UHR
;
NMIROUT         PHA
                LDA CIA2+13
                LDA ICONFLG
                BNE NMIROUTX
                INC MINUTE
                LDA POSCMPCTR
                BEQ NMIROUTX
                DEC POSCMPCTR
NMIROUTX        PLA
                RTI
;
;--- SPRITES MITSCROLLEN
;
SPRSCROLL       STA IA
                LDA CNTRLFLG
                BEQ SPRSCRA
                LDA #0
                DAT $2C
SPRSCRA         LDA #1
                STA IB
SPRSCRB         TAX
                LDY IA
                LDA SMTYP,X
                BMI SPRSCRC
                LDA #1
                JSR SPRMOVE
                BCC SPRSCRC
                LDA #255
                STA SMTYP,X
                STA SMFIXPERS,X
                LDA ZWEIERPOT,X
                EOR #255
                AND V1
                STA V1
SPRSCRC         INC IB
                LDA IB
                CMP #8
                BCC SPRSCRB
                RTS
;
;--- 16/16 ZEICHENSATZANIMATION
;
ZSANI           LDX ZSANIFLG
                BMI ZSANIX
ZSANIA          LDA AUFCHR,X
                BMI ZSANIAA
                JSR ZSANIB
ZSANIAA         INX
                CPX #16
                BCC ZSANIAB
                LDX #0
ZSANIAB         STX ZSANIFLG
ZSANIX          RTS
;
;
;
ZSANIB          DEC SPEEDCTR,X
                BEQ ZSANIBA
                RTS
;
ZSANIBA         JSR CHRADR
                LDA IZPB
                STA IZPA
                LDA IZPB+1
                CLC
                ADC #ZSRAM1-ZSRAMANI>
                STA IZPA+1
;
                LDA SPEED,X
                STA SPEEDCTR,X
;
;
;
                LDA ANIART,X
                LDY #0
ZSANID          LSR
                BCC ZSANIDA
                PHA
                TYA
                PHA
                LDA IZPA
                PHA
                LDA IZPA+1
                PHA
                JSR ZSANIDB
                PLA
                STA IZPA+1
                PLA
                STA IZPA
                PLA
                TAY
                PLA
ZSANIDA         INY
                INY
                CPY #12
                BCC ZSANID
                RTS
;
ZSANIDB         LDA ZSANIDT,Y
                STA IZPB
                LDA ZSANIDT+1,Y
                STA IZPB+1
                JMP (IZPB)
;
ZSANIDT         DAT ZSANI1,ZSANI2,ZSANI4,ZSANI5,ZSANI6,ZSANI7
;
;
;
ZSANI1          LDA VONCHR,X   ;SCHLEIFE
                CLC
                ADC ANZAHLCTR,X
                JSR CHRADR
                JSR COPYCHAR
                INC ANZAHLCTR,X
                LDA ANZAHLCTR,X
                CMP ANZAHL,X
                BCC ZSANI1X
                LDA #0
                STA ANZAHLCTR,X
ZSANI1X         RTS
;
;
;
ZSANI2          LDA VONCHR,X   ;VOR/RUCK
                CLC
                ADC ANZAHLCTR,X
                JSR CHRADR
                JSR COPYCHAR
                LDA ANIART,X
                BMI ZSANI2A
                INC ANZAHLCTR,X
                LDA ANZAHLCTR,X
                CMP ANZAHL,X
                BCC ZSANI2X
                DEC ANZAHLCTR,X
                DEC ANZAHLCTR,X
                LDA ANIART,X
                ORA #128
                STA ANIART,X
                BNE ZSANI2X
ZSANI2A         DEC ANZAHLCTR,X
                BPL ZSANI2X
                LDA #1
                STA ANZAHLCTR,X
                LDA ANIART,X
                AND #127
                STA ANIART,X
ZSANI2X         RTS
;
;
;
ZSANI4          TXA           ;SCHIEB  U
                PHA
                LDA IZPA
                LDY IZPA+1
                STA IZPB
                STY IZPB+1
                LDX #4
ZSANI4A         LDY #7
                LDA (IZPA),Y
                PHA
                DEY
ZSANI4B         LDA (IZPA),Y
                INY
                STA (IZPA),Y
                DEY
                DEY
                BPL ZSANI4B
                CLC
                LDA IZPA
                ADC #8
                STA IZPA
                DEX
                BNE ZSANI4A
                LDY #8
                PLA
                STA (IZPB),Y
                LDY #0
                PLA
                STA (IZPB),Y
                LDY #24
                PLA
                STA (IZPB),Y
                LDY #16
                PLA
                STA (IZPB),Y
                PLA
                TAX
                RTS
;
;
;
ZSANI5          TXA         ;SCHIEB LI
                PHA
                LDY #2
ZSANI5A         CLC
                LDA IZPA
                STA ZSANI5B+1
                STA ZSANI5E+1
                ADC #8
                STA ZSANI5D+1
                LDA IZPA+1
                STA ZSANI5B+2
                STA ZSANI5D+2
                STA ZSANI5E+2
                LDX #7
ZSANI5B         LDA $FFFE,X
                BMI ZSANI5C
                CLC
                BCC ZSANI5D
ZSANI5C         SEC
ZSANI5D         ROL $FFFF,X
ZSANI5E         ROL $FFFE,X
                DEX
                BPL ZSANI5B
                CLC
                LDA IZPA
                ADC #16
                STA IZPA
                DEY
                BNE ZSANI5A
                PLA
                TAX
                RTS
;
;
;
ZSANI6          TXA           ;SCHIEB  O
                PHA
                LDA IZPA
                LDY IZPA+1
                STA IZPB
                STY IZPB+1
                LDX #4
ZSANI6A         LDY #0
                LDA (IZPA),Y
                PHA
                INY
ZSANI6B         LDA (IZPA),Y
                DEY
                STA (IZPA),Y
                INY
                INY
                CPY #8
                BNE ZSANI6B
                CLC
                LDA IZPA
                ADC #8
                STA IZPA
                DEX
                BNE ZSANI6A
                LDY #15
                PLA
                STA (IZPB),Y
                LDY #7
                PLA
                STA (IZPB),Y
                LDY #31
                PLA
                STA (IZPB),Y
                LDY #23
                PLA
                STA (IZPB),Y
                PLA
                TAX
                RTS
;
;
;
ZSANI7          TXA         ;SCHIEB RE
                PHA
                LDY #2
ZSANI7A         CLC
                LDA IZPA
                STA ZSANI7D+1
                ADC #8
                STA ZSANI7B+1
                STA ZSANI7E+1
                LDA IZPA+1
                STA ZSANI7B+2
                STA ZSANI7D+2
                STA ZSANI7E+2
                LDX #7
ZSANI7B         LDA $FFFF,X
                AND #1
                BNE ZSANI7C
                CLC
                BCC ZSANI7D
ZSANI7C         SEC
ZSANI7D         ROR $FFFE,X
ZSANI7E         ROR $FFFF,X
                DEX
                BPL ZSANI7B
                CLC
                LDA IZPA
                ADC #16
                STA IZPA
                DEY
                BNE ZSANI7A
                PLA
                TAX
                RTS
;
;
;
CHRADR          AND #63     ;ZEICHENADR.
                LDY #0
                STY IZPB+1
                LDY #5
CHRADRA         ASL
                ROL IZPB+1
                DEY
                BNE CHRADRA
                STA IZPB
                LDA IZPB+1
                CLC
                ADC #ZSRAMANI>
                STA IZPB+1
                RTS
;
;
COPYCHAR        LDY #31        ;COPIEREN
COPYCHARA       LDA (IZPB),Y
                STA (IZPA),Y
                DEY
                BPL COPYCHARA
                RTS
;
;--- SOUNDROUTINEN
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

