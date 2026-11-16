                ORG $C0B0
                ORG $0300
;
VIA1            EQU $1800
VIA2            EQU $1C00
RESET           EQU $EAA0
;
TRACK           EQU $0E
SECTOR          EQU $0F
IECDAT          EQU $C6
JOBSP4          EQU $04
PUFFER4         EQU $0700
;
ATN             EQU %10000000
DATAIN          EQU %00000001
DATAOUT         EQU %00000010
CLOCKIN         EQU %00000100
CLOCKOUT        EQU %00001000
;
;
;
;
MAINLOOP        JSR LEDOFF
                LDX #$45
                STX IECDAT
                TXS
MAINLOOPA       LDA #0
                STA VIA1
                LDA VIA1
                BMI MAINLOOPB
                DEC IECDAT
                BNE MAINLOOPA
                ORA #CLOCKOUT
                STA VIA1
                NOP
                NOP
                NOP
                NOP
                LDA VIA1
                BMI MAINLOOPC
                CLI
                NOP
                SEI
                JMP MAINLOOPA
;
MAINLOOPB       ORA #CLOCKOUT
                STA VIA1
MAINLOOPC       LDA VIA1
                BMI MAINLOOPC
                JSR LEDON
;
                JSR IECIN
                BPL MAINLOOPD
                JMP RESET
MAINLOOPD       STA TRACK
                JSR IECIN
                BMI TALK
;
LISTEN          STA SECTOR
                LDY #0
LISTENA         JSR IECIN
                STA PUFFER4,Y
                INY
                BNE LISTENA
                JSR WRITEBL
                JMP MAINLOOP
;
TALK            AND #$7F
                STA SECTOR
                JSR READBL
                LDY #0
TALKA           LDA PUFFER4,Y
                JSR IECOUT
                INY
                BNE TALKA
                BEQ MAINLOOP
;
;
IECIN           LDX #8
                LDA VIA1
                AND #255-8-2  ;CO+DO
                STA VIA1
IECINA          JSR WAITCIHI
                LDA VIA1
                LSR
                ROR IECDAT
                JSR WAITCILO
                DEX
                BNE IECINA
;
IECINB          LDA VIA1
                AND #255-2
                ORA #CLOCKOUT
                STA VIA1
                LDA IECDAT
                RTS
;
;
IECOUT          EOR #255
                STA IECDAT
                LDX #8
                LDA #255-CLOCKOUT
                AND VIA1
                STA VIA1
IECOUTA         JSR WAITCIHI
                LDA #0
                LSR IECDAT
                BCC IECOUTB
                JSR SNDBIT1
                BNE IECOUTC
IECOUTB         JSR SNDBIT0
IECOUTC         JSR WAITCILO
                DEX
                BNE IECOUTA
                BEQ IECINB
;
;
;
WAITCILO        LDA #CLOCKIN
                BIT VIA1
                BNE WAITCILO
                RTS
;
WAITCIHI        LDA #CLOCKIN
                BIT VIA1
                BMI UNTALK
                BEQ WAITCIHI
                RTS
;
UNTALK          ASL
                ORA VIA1
                STA VIA1
UNTALKA         BIT VIA1
                BMI UNTALKA
                JMP MAINLOOP
;
SNDBIT0         LDA #255-DATAOUT
                AND VIA1
                STA VIA1
                RTS
;
SNDBIT1         LDA #DATAOUT
                ORA VIA1
                STA VIA1
                RTS
;
LEDOFF          SEI
                LDA #255-8
                AND VIA2
                STA VIA2
                RTS
;
LEDON           SEI
                LDA #8
                ORA VIA2
                STA VIA2
                RTS
;
;
WRITEBL         LDA #$90
                DAT $2C
READBL          LDA #$80
                STA JOBSP4
                CLI
READBLA         LDA JOBSP4
                BMI READBLA
                SEI
                LDA #$FF
                STA $48    ;MOTORAUS TMR
                RTS

