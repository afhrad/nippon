                ORG $4700
V               EQU $D000
CIA2            EQU $DD00
CLRSCR          EQU $E544
COPYPARTS       EQU 5
MUSICON         EQU $C000
ZPA             EQU $F9
ZPB             EQU $FB
ZPC             EQU $FD
;
;
                SEI
                LDA #0
                STA V+32
                STA V+33
                LDA V+17
                AND #255-16
                STA V+17
                LDX #COPYPARTS
COPYLP          LDY #5
COPYLPA         LDA COPYDAT,Y
                STA ZPA,Y
                DEY
                BPL COPYLPA
                LDA 1
                PHA
                AND ZPC+1
                STA 1
                JSR PCOPY
                PLA
                STA 1
                CLC
                LDA COPYLPA+1
                ADC #6
                STA COPYLPA+1
                DEX
                BNE COPYLP
;
                LDA CIA2
                AND #252
                STA CIA2
                LDA #%01001000
                STA V+24
                LDA V+17
                ORA #%00110000
                STA V+17
                LDA V+22
                ORA #16
                STA V+22
                LDA #6
                STA V+33
                CLI
                JMP MUSICON
;
;
PCOPY           LDY #0
PCOPYA          LDA (ZPA),Y
                STA (ZPB),Y
                INY
                BNE PCOPYA
                INC ZPA+1
                INC ZPB+1
                DEC ZPC
                BNE PCOPYA
                RTS
;
;
COPYDAT         DAT $478D,$E000,$20,255
                DAT $66CD,$D000,$04,251
                DAT $6AB5,$D800,$04,255
                DAT $6E9E,$C000,$0D,255
                DAT $7B68,$9000,$08,255
;
;PIC,VR,CR,SNDROUT,SOUNDDAT

