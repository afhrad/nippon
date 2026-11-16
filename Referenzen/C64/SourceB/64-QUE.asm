                ORG $C400
;------------
;konst. floppyrout
;
ATN             EQU %00001000
CLOCKOUT        EQU %00010000
DATAOUT         EQU %00100000
CLOCKIN         EQU %01000000
DATAIN          EQU %10000000
;
CIA2            EQU $DD00
;
NSECTOR         EQU 830
NTRACK          EQU 831
NTOUTCTR        EQU 832
NIECDAT         EQU 833
;
                JMP TALK
                JMP LISTEN
                JMP IECIN
                JMP IECOUT
                JMP UNTALK
;
;NIPPON LADEROUTINEN
;
TALK            LDA NSECTOR
                ORA #128
                BMI LISTENB
;
;
LISTEN          LDA NSECTOR
                AND #127
LISTENB         BIT CIA2
                BVC LISTENB
;
;
SNDATN          PHA
                LDA #0
                STA NTOUTCTR
                JSR SETATN
;
SNDATNLP        BIT CIA2
                BVC SNDATNA
                INC NTOUTCTR
                BPL SNDATNLP
                PLA
                JMP TIMEOUT
;
SNDATNA         JSR STOPATN
                LDA NTRACK
                BPL SNDATNB
                PLA
                LDA #255
                JMP IECOUT
SNDATNB         JSR IECOUT
                PLA
                JSR IECOUT
                CLC
                RTS
;
;
SETATN          LDA #ATN
                SEI
                ORA CIA2
                STA CIA2
                CLI
                NOP
                NOP
                RTS
;
STOPATN         NOP
                NOP
                SEI
                LDA CIA2
                AND #255-ATN
                STA CIA2
                CLI
                RTS
;
UNTALK          JSR WAITFLOP
UNTALKA         BIT CIA2
                BVC UNTALKA
                JSR SETATN
UNTALKB         BIT CIA2
                BVS UNTALKB
                JMP STOPATN
;
;
;
IECOUT          STA NIECDAT
                TXA
                PHA
                JSR CLRCIA
                LDX #8
                JSR WAITCIHI
IECOUTA         LSR NIECDAT
                BCC IECOUTB
                JSR SENDBIT0
                BNE IECOUTC
IECOUTB         JSR SENDBIT1
IECOUTC         JSR WAITFLOP
                JSR CLRCIA
                JSR WAITFLOP
                DEX
                BNE IECOUTA
                PLA
                TAX
                RTS
;
;
;
IECIN           TXA
                PHA
                JSR CLRCIA
                LDX #8
                JSR WAITCIHI
IECINA          LDA #CLOCKOUT
                SEI
                ORA CIA2
                STA CIA2
                CLI
                JSR WAITFLOP
                LDA CIA2
                ASL
                ROR NIECDAT
                JSR CLRCIA
                JSR WAITFLOP
                DEX
                BNE IECINA
                PLA
                TAX
                LDA NIECDAT
                RTS
;
;
;
CLRCIA          LDA #7
                SEI
                AND CIA2
                STA CIA2
                CLI
                RTS
;
WAITFLOP        TXA
                LDX #7
WAITFLOPA       DEX
                BNE WAITFLOPA
                TAX
                RTS
;
WAITCIHI        LDA #CLOCKIN
                BIT CIA2
                BEQ WAITCIHI
                RTS
;
SENDBIT0        LDA #CLOCKOUT+DATAOUT
                DAT $2C
;
SENDBIT1        LDA #CLOCKOUT
                SEI
                ORA CIA2
                STA CIA2
                CLI
                RTS
;
;
TIMEOUT         LDX #0
TOL             LDA TODAT,X
                JSR $FFD2
                BMI TIMEOUTX
                INX
                BNE TOL
TIMEOUTX        JMP TIMEOUTX
;
TODAT           DAT 0 'DISK ERROR' 141

