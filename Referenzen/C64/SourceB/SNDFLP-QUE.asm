                ORG $C800
FROUTADR        EQU $C900
;
; -----------------------------
; -- FLOPPYPROGRAM AN FLOPPY --
; -----------------------------
;
SNDFLOPPY       LDA #$37
                STA 1
                LDA #8
                STA $BA
                JSR $FFB1   ;LISTEN
                LDA #15+$60
                STA $B9
                JSR $FF93   ;SECLISTEN
                LDA #'I'
                JSR $FFA8
                JSR $FFAE
                LDA #FROUTADR<
                STA SNDDAT+1
                LDA #FROUTADR>
                STA SNDDAT+2
                LDA #0
                STA MWDAT+3
                LDA #3
                STA MWDAT+4
;
;
SNDFLLP         LDA #8
                STA $BA
                JSR $FFB1   ;LISTEN
                LDA #15+$60
                STA $B9
                JSR $FF93   ;SECLISTEN
                LDX #0        ;M-W AB
MWLP            LDA MWDAT,X   ;$0300
                JSR $FFA8
                INX
                CPX #6
                BNE MWLP
;
                LDY #0
SNDDAT          LDA $FFFF,Y ;16 DATEN-
                JSR $FFA8   ;BYTES
                INY         ;SENDEN
                CPY #16
                BNE SNDDAT
                JSR $FFAE
;
;
                CLC           ;ADRESSEN
                LDA SNDDAT+1  ;UM JE 16
                ADC #16       ;ERHOEHEN
                STA SNDDAT+1
                LDA SNDDAT+2
                ADC #0
                STA SNDDAT+2
                CLC
                LDA MWDAT+3
                ADC #16
                STA MWDAT+3
                LDA MWDAT+4
                ADC #0
                STA MWDAT+4
                CMP #5
                BCC SNDFLLP
;
;
                LDA #8
                STA $BA
                JSR $FFB1   ;LISTEN
                LDA #15+$60
                STA $B9
                JSR $FF93   ;SECLISTEN
                LDX #0        ;M-E AB
SNDFLLPC        LDA MEDAT,X   ;$0300
                JSR $FFA8     ;SENDEN
                INX
                CPX #5
                BNE SNDFLLPC
                JMP $FFAE
;
;
;
;
;
MWDAT           DAT 'M-W' 0 3 16
MEDAT           DAT 'M-E' 0 3

