;
;procs
;
                JMP STIMER
                JMP LTIMER
                JMP NPRINT
                JMP RAMPOS
                JMP SMOVE
                JMP TALK
                JMP LISTEN
                JMP IECIN
                JMP IECOUT
                JMP UNTALK
                JMP LOAD
                JMP SAVE
                JMP JOYSTICK
                JMP BYTEWORT
                JMP NMENU
                JMP GETSTRING
                JMP PRSTRING
                JMP NINPUT
                JMP BYTEASC
                JMP INCTUS
                JMP LOADSTOP
                JMP PFILL
                JMP PCOPY
                JMP MULT8BIT
                JMP ZSDEL
                JMP ZSFILL
                JMP WAITSTICK
                JMP GUPSTRING
                JMP LOADMAP
                JMP LDMAPEXE
                JMP GETMAP
                JMP GETTUS
                JMP SPRBITPOS
                JMP NEARSPR
                JMP SETWPNSHP
                JMP SETARMSHP
                JMP PRSKILL
                JMP MAPPRINT
                JMP SCRPRINT
                JMP MAPPRCOL
                JMP SPELLCOPY
                JMP SETPLRSPR
                JMP SETVOICE1
                JMP SETVOICE2
                JMP PLPOSCMP
                JMP SEARCHEXE
                JMP MAPPOS
                JMP MAPSWITCH
                JMP GETPRPTR
                JMP GETPOSPTR
                JMP CLOCK
                JMP MAPONSCR
                JMP ESTOP
                JMP RANDOMIZE
                JMP LIGHTCHK
                JMP LIGHT1
                JMP SETETIMER
                JMP PLPOSIT
                JMP RESTLOAD
                JMP WAITBUTTN
                JMP SWAPCOPY
                JMP RIGHTPOS
                JMP CLOCKEXE
                JMP POSTOBLCK
                JMP CURSELOAD
                JMP ZAHLPR
                JMP MAINTIMER
                JMP CTRTORAM
                JMP DISKWAIT
                JMP NORMTEXT
                JMP STATPRINT
                JMP BYTEHEAD
                JMP GOLDAB
                JMP GOLDZU
                JMP PCLOCKSET
                JMP STATUEEXE
                JMP DOORSET
;
;
NPRINT          STA NPZEICHEN
                TXA
                PHA
                TYA
                PHA
                LDA NPZEICHEN
                AND #127
                CMP #4
                BCS NPRINTC
                ASL
                TAX
                LDA NPDAT,X
                STA NPRINTA+1
                LDA NPDAT+1,X
                STA NPRINTA+2
NPRINTA         JSR $FFFF
                JMP NPRINTX
;
NPDAT           DAT NPRINT1,NPRINT2,NPRINT3,NPRINT4
;
NPRINTC         LDX NPSPALTE
                CPX #21
                BCC NPRINTCA
                JSR NPRINT2
NPRINTCA        LDA NPZEICHEN
                AND #63
NPRINTCB        STA VRAM3+DPOS,X
                LDA #NPCOL
NPRINTCC        STA CRAM+DPOS,X
                INC NPSPALTE
NPRINTX         PLA
                TAY
                PLA
                TAX
                LDA NPZEICHEN
                STA NPOLDCHR
                RTS
;
;
NPRINT1         LDA NPOLDCHR
                AND #63
                BEQ NPRINT1X
                LDA A
                PHA
                LDA #ZANZ
                STA A
NPRINT1A        JSR NPRINT2
                DEC A
                BNE NPRINT1A
                PLA
                STA A
NPRINT1X        RTS
;
;
NPRINT2         LDX #20
                LDA NPFLG
                BNE NPRINT2A
                JSR NPRINT21
                JMP NPRINT2B
NPRINT2A        JSR NPRINT22
NPRINT2B        JSR NPRINT23
                LDA #1
                JSR LTIMER
                LDX #0
                STX NPSPALTE
                RTS
;
NPRINT21        LDA VRAM3+690,X
                STA VRAM3+650,X
                LDA VRAM3+730,X
                STA VRAM3+690,X
                LDA VRAM3+770,X
                STA VRAM3+730,X
                LDA VRAM3+810,X
                STA VRAM3+770,X
                LDA #32
                STA VRAM3+810,X
                DEX
                BPL NPRINT21
                INC NPCTR
                RTS
;
NPRINT22        LDA VRAM3+770,X
                STA VRAM3+810,X
                LDA VRAM3+730,X
                STA VRAM3+770,X
                LDA VRAM3+690,X
                STA VRAM3+730,X
                LDA VRAM3+650,X
                STA VRAM3+690,X
                LDA #32
                STA VRAM3+650,X
                DEX
                BPL NPRINT22
                DEC NPCTR
                RTS
;
;
NPRINT23        LDX #3
NPRINT23F       LDA ZPC,X
                PHA
                DEX
                BPL NPRINT23F
                LDA NPCTR
                BMI NPRINT23A
                CMP #4
                BCC NPRINT23B
                LDA #0
                DAT $2C
NPRINT23A       LDA #3
                STA NPCTR
NPRINT23B       ASL
                TAX
                LDA NP23DAT,X
                STA ZPC
                LDA NP23DAT+1,X
                STA ZPC+1
                LDA #ZSRAM2+512<
                STA ZPD
                LDA #ZSRAM2+512>
                STA ZPD+1
;
                LDY #127
NPRINT23C       LDA (ZPC),Y
                STA (ZPD),Y
                DEY
                BPL NPRINT23C
                LDX #0
NPRINT23D       PLA
                STA ZPC,X
                INX
                CPX #4
                BCC NPRINT23D
                RTS
;
NP23DAT         DAT SCROLLRAM,SCROLLRAM+$80,SCROLLRAM+$100,SCROLLRAM+$180
;
;
NPRINT3         LDA #0
                STA NPFLG
                LDA #VRAM3+DPOS<
                LDY #VRAM3+DPOS>
                LDX #CRAM+DPOS>
                BNE NPRINT4A
;
NPRINT4         LDA #1
                STA NPFLG
                LDA #VRAM3+UPOS<
                LDY #VRAM3+UPOS>
                LDX #CRAM+UPOS>
NPRINT4A        STA NPRINTCB+1
                STY NPRINTCB+2
                STA NPRINTCC+1
                STX NPRINTCC+2
                RTS
;
;
STIMER          STA CIA1+5
                LDA #255
                STA CIA1+4
                LDA #%00001001
                STA CIA1+14
STIMERA         LDA CIA1+14
                AND #1
                BNE STIMERA
                STA CIA1+14
                RTS
;
LTIMER          STA CIA1+6
                LDA #0
                STA CIA1+7
                LDA #255
                STA CIA1+4
                STA CIA1+5
                LDA #%01001001
                STA CIA1+15
                LDA #%00000001
                STA CIA1+14
LTIMERB         LDA CIA1+15
                AND #1
                BNE LTIMERB
                STA CIA1+15
                STA CIA1+14
                RTS
;
;
JOYSTICK        JSR KOLLISION
                JSR DISPLAY
                LDA #224
                STA CIA1+2
                LDA CIA1
                AND #%00011111
                STA STICKVAR
                LDX #0
;
                CMP #31
                BEQ STICKBB
                INX
STICKBA         LSR
                BCC STICKBB
                INX
                CPX #5
                BNE STICKBA
STICKBB         LDA STICKVAR
                AND #16
                RTS
;
;
SMOVE           STA SMOVEPTR
                LDA SMOVEDATA,Y
                STA SMOVEB+1
                LDA SMOVEDATB,Y
                STA SMOVEB+2
                TXA
                TAY
                ASL
                TAX
SMOVEB          JSR $FFFF
                PHP
                TYA
                TAX
                PLP
                RTS
;
SMOVEDATA       DAT SMOVE1<,SMOVE2<,SMOVE3<,SMOVE4<
SMOVEDATB       DAT SMOVE1>,SMOVE2>,SMOVE3>,SMOVE4>
;
;
;
SMOVE1          LDA V1+4,X
                SEC
                SBC SMOVEPTR
                BCC SMOVE1X
                STA V1+4,X
                CLC
                RTS
SMOVE1X         SEC
                RTS
;
SMOVE2          LDA V1+4,X
                CLC
                ADC SMOVEPTR
                CMP #190
                BCS SMOVE1X
                STA V1+4,X
                CLC
                RTS
;
SMOVE3          LDA V1+3,X
                SEC
                SBC SMOVEPTR
                STA SMOVEPTR
                BCS SMOVE3X
                LDA V1+1
                AND ZWEIERPOT,Y
                BEQ SMOVE1X
SMOVE3A         LDA V1+1
                EOR ZWEIERPOT,Y
                STA V1+1
SMOVE3X         LDA SMOVEPTR
                STA V1+3,X
                CLC
                RTS
;
SMOVE4          LDA V1+1
                AND ZWEIERPOT,Y
                BNE SMOVE4A
                LDA V1+3,X
                CLC
                ADC SMOVEPTR
                STA SMOVEPTR
                BCS SMOVE3A
                STA V1+3,X
                RTS
SMOVE4A         LDA V1+3,X
                CLC
                ADC SMOVEPTR
                CMP #112
                BCS SMOVE1X
                STA V1+3,X
                RTS
;
;
TALK            LDA NSECTOR
                ORA #128
                BMI LISTENB
;
;
LISTEN          LDA NSECTOR
                AND #127
LISTENB         STA NSECTOR
LISTENC         BIT CIA2
                BVC LISTENC
;
;
SNDATN          LDA #0
                STA NTOUTCTR
                JSR SETATN
                BVC LISTENC
;
SNDATNLP        BIT CIA2
                BVC SNDATNA
                INC NTOUTCTR
                BPL SNDATNLP
                JMP TIMEOUT
;
SNDATNA         JSR STOPATN
                LDA NTRACK
                BPL SNDATNB
                LDA #255
                JMP IECOUT
SNDATNB         JSR IECOUT
                LDA NSECTOR
                JSR IECOUT
                LDA NSECTOR
                AND #127
                STA NSECTOR
                CLC
                RTS
;
;
SETATN          LDA #ATN
                SEI
                ORA CIA2
                BIT CIA2
                BVC SETATNA
                STA CIA2
SETATNA         CLI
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
TIMEOUT         JMP TIMEOUT
;
;
LOAD            STX LOADC+1
                STY LOADC+2
                STA F
LOADA           JSR TALK
                BCS LOADA
                LDY #0
LOADB           JSR IECIN
LOADC           STA $FFFF,Y
                INY
                BNE LOADB
                JSR INCTUS
                INC LOADC+2
                DEC F
                BNE LOADA
                RTS
;
;
SAVE            STX SAVEB+1
                STY SAVEB+2
                STA F
SAVEA           JSR LISTEN
                BCS SAVEA
                LDY #0
SAVEB           LDA $FFFF,Y
                JSR IECOUT
                INY
                BNE SAVEB
                JSR INCTUS
                INC SAVEB+2
                DEC F
                BNE SAVEA
                RTS
;
;
NMENU           STA NMENUANZ
                INC NMENUANZ
                STX NMENUSPTR
                STY NMENUSPTR+1
                LDA #0
                JSR NPRINT
                LDA #1
                STA NMENUDIR
                LDA #132
                STA NMENUZEI
                LDA #4
                STA E
                LDA #255
                STA F
                LDA #0
                STA NMENUCTR
                LDA NMENUFLG
                BPL NMENUA
                JSR NMGETSTR
                JSR PRSTRING
;
NMENUA          JSR NMNEXTSTR
                BCS NMENUB
                JSR NMPRNTSTR
                LDA F
                BPL NMENUAA
                LDA NMENUCTR
                STA F
NMENUAA         DEC E
                BNE NMENUA
;
NMENUB          LDA F
                STA NMENUCTR
                LDX E
                INX
                STX NMENUZEI
                JSR NMSELON
;
NMENUC          JSR WAITSTICK
                BEQ NMENUX
                CPX #2
                BCC NMENUCA
                LDA NMENUANZ
                STA NMENUCTR
                JMP NMENUX
;
NMENUCA         STX NMENUDIR
                JSR NMNEXTSTR
                BCS NMENUC
                JSR NMSELOFF
                JSR NMNEXTZEI
                JSR NMPRNTSTR
                JSR NMSELON
NMENUD          LDA #1
                JSR LTIMER
                JMP NMENUC
;
NMENUX          JSR NMSELOFF
                LDA #2
                JSR NPRINT
                LDA #0
                JSR NPRINT
                DEC NMENUCTR
                LDA NMENUCTR
                RTS
;
;
NMSELON         LDA NMENUCTR
                BNE NMSELONA
                BIT NMENUFLG
                BVS NMSELONA
                INC NMENUZEI
                LDA NMENULCTR
                STA NMENUCTR
NMSELONA        LDA #NMENUCOL
                DAT $2C
;
NMSELOFF        LDA #NPCOL
                STA A
                STX XREG
                STY YREG
                LDA NMENUFLG
                AND #8
                BNE NMSELOFFX
;
                LDA NMENUZEI
                AND #7
                TAY
                LDA NMSELDAT,Y
                TAY
                LDX #21
                LDA A
NMSELOFFA       STA CRAM+UPOS,Y
                DEY
                DEX
                BNE NMSELOFFA
NMSELOFFX       LDX XREG
                LDY YREG
                RTS
;
NMSELDAT        DAT 20,60,100,140,180
;
;
NMNEXTZEI       LDA NMENUZEI
                AND #7
                STA NMENUZEI
                LDA NMENUDIR
                BEQ NMNXTZ2
;
                LDA NMENUZEI
                CMP #4
                BCS NMNXTZ2A
                INC NMENUZEI
                RTS
;
NMNXTZ2         LDA NMENUZEI
                BEQ NMNXTZ2A
                DEC NMENUZEI
                RTS
NMNXTZ2A        ORA #128
                STA NMENUZEI
                RTS
;
;
NMNEXTSTR       LDA NMENUCTR
                STA NMENULCTR
                LDX NMENUDIR
                BEQ NMNXTSTB
;
NMNXTSTA        LDA NMENUCTR
                CMP NMENUANZ
                BCS NMNXTSTAX
NMNXTSTAA       INC NMENUCTR
                JSR NMGETSTR
                BCS NMNXTSTA
                RTS
NMNXTSTAX       LDA NMENULCTR
                STA NMENUCTR
                SEC
                RTS
;
NMNXTSTB        LDA NMENUCTR
                BEQ NMNXTSTAX
                LDX NMENUFLG
                BMI NMNXTSTBA
                CMP #2
                BCC NMNXTSTAX
NMNXTSTBA       DEC NMENUCTR
                JSR NMGETSTR
                BCS NMNXTSTB
                RTS
;
;
NMPRNTSTR       LDA NMENUZEI
                BPL NMPRSTRX
;
                LDA NMENUDIR
                EOR #1
                CLC
                ADC #2
                JSR NPRINT
                LDA #1
                JSR NPRINT
;
                JSR PRSTRING
                LDA NMENUFLG
                AND #%00110000
                BEQ NMPRSTRX
                TAX
                LDA NMENUCTR
                BEQ NMPRSTRX
                CMP NMENUANZ
                BEQ NMPRSTRX
;
                CPX #32
                BCS NMPRSTRA
                TAY
                DEY
                LDA (NMENUNPTR),Y
                TAX
                LDY #0
                BEQ NMPRSTRB
;
NMPRSTRA        ASL
                TAY
                DEY
                DEY
                LDA (NMENUNPTR),Y
                TAX
                INY
                LDA (NMENUNPTR),Y
                TAY
NMPRSTRB        LDA #16
                STA NPSPALTE
                SEC
                JSR BYTEASC
;
NMPRSTRX        RTS
;
;
NMGETSTR        LDA NMENUCTR
                BNE NMGETSTRA
                LDX NMENUHPTR
                LDY NMENUHPTR+1
                CLC
                RTS
;
NMGETSTRA       CMP NMENUANZ
                BCC NMGETSTRC
                LDA NMENUFLG
                AND #8
                BNE NMGETSTRB
                LDX NMENUTXT
                LDY NMENUTXT+1
                CLC
                RTS
NMGETSTRB       LDX NMENUTXT
                LDY NMENUTXT+1
                LDA #1
                JSR GETSTRING
                CLC
                RTS
;
NMGETSTRC       LDA NMENUFLG
                LSR
                BCS NMGETSTR1
                LSR
                BCS NMGETSTR2
;
;
NMGETSTR3       LDY NMENUCTR
                DEY
                LDA (NMENUWPTR),Y
                BNE NMGETSTR1
NMGETST3X       SEC
                RTS
NMGETSTR1       LDX NMENUCTR
                DEX
                TXA
                LDX NMENUSPTR
                LDY NMENUSPTR+1
                JSR GETSTRING
                CLC
                RTS
;
;
NMGETSTR2       LDA NMENUWPTR
                STA ZPA
                LDA NMENUWPTR+1
                LDY NMENUCTR
                DEY
NMGETST2A       LSR
                ROR ZPA
                DEY
                BPL NMGETST2A
                BCC NMGETST3X
                BCS NMGETSTR1
;
;
GETSTRING       STX GSTRINGB+1
                STY GSTRINGB+2
                TAX
                BEQ GSTRINGX
GSTRINGA        LDY #0
GSTRINGB        LDA $FFFF,Y
                BMI GSTRINGC
                INY
                BNE GSTRINGB
GSTRINGC        INY
                TYA
                CLC
                ADC GSTRINGB+1
                STA GSTRINGB+1
                BCC GSTRINGD
                INC GSTRINGB+2
GSTRINGD        DEX
                BNE GSTRINGA
GSTRINGX        LDX GSTRINGB+1
                LDY GSTRINGB+2
                RTS
;
;
PRSTRING        STX PRSTRINGA+1
                STY PRSTRINGA+2
                LDX #0
PRSTRINGA       LDA $FFFF,X
                EOR #38
                EOR #105
                JSR NPRINT
                BMI PRSTRINGX
                INX
                BNE PRSTRINGA
PRSTRINGX       RTS
;
;
NINPUT          STA NMENUANZ
                STX NMENUDIR
                STY NMENUCTR
                LDA #0
                STA NMENUSPTR
                STA NMENUSPTR+1
                LDA NPFLG
                BNE NINPUTA
                LDA #VRAM3+DPOS<
                LDY #VRAM3+DPOS>
                BNE NINPUTB
NINPUTA         LDA #VRAM3+UPOS<
                LDY #VRAM3+UPOS>
NINPUTB         CLC
                ADC NMENUANZ
                STA NMENUHPTR
                STA NMENUNPTR
                STY NMENUHPTR+1
                TYA
                CLC
                ADC #CRAM-VRAM3>
                STA NMENUNPTR+1
;
                LDY #4
                STY NMENUFLG
NINPUTC         LDA #48
                STA (NMENUHPTR),Y
                LDA #NPCOL
                STA (NMENUNPTR),Y
                DEY
                BPL NINPUTC
                LDY #3
                JSR INPUTCOLA
;
NINPUTD         JSR JOYSTICK
                BEQ NINPUTX
                DEX
                BMI NINPUTD
;
                TXA
                ASL
                TAX
                LDA NINPUTDTA,X
                STA NINPUTE+1
                LDA NINPUTDTA+1,X
                STA NINPUTE+2
                LDY NMENUFLG
NINPUTE         JSR NINPUT1
                LDA #1
                JSR LTIMER
                JMP NINPUTD
;
NINPUTX         JSR INPUTCOLB
                LDA #2
                JSR LTIMER
                LDX NMENUSPTR
                LDY NMENUSPTR+1
                RTS
;
NINPUTDTA       DAT NINPUT1,NINPUT2,NINPUT3,NINPUT4
;
;
NINPUT1         LDA (NMENUHPTR),Y
                CMP #57
                BCS NINPUT1X
                CLC
                LDA NMENUSPTR
                ADC BTESTRDTA,Y
                TAX
                LDA NMENUSPTR+1
                ADC BTESTRDTB,Y
                BCS NINPUT1X
                JSR NINPUTCMP
                BCC NINPUT1A
                RTS
NINPUT1A        STX NMENUSPTR
                STA NMENUSPTR+1
                LDA (NMENUHPTR),Y
                ADC #1
                STA (NMENUHPTR),Y
NINPUT1X        RTS
;
;
NINPUT2         LDA (NMENUHPTR),Y
                CMP #49
                BCC NINPUT2X
                SEC
                LDA NMENUSPTR
                SBC BTESTRDTA,Y
                STA NMENUSPTR
                LDA NMENUSPTR+1
                SBC BTESTRDTB,Y
                STA NMENUSPTR+1
                SEC
                LDA (NMENUHPTR),Y
                SBC #1
                STA (NMENUHPTR),Y
NINPUT2X        RTS
;
;
NINPUT3         LDA NMENUFLG
                BEQ NINPUT2X
                JSR INPUTCOLB
                DEC NMENUFLG
                JMP INPUTCOLA
;
NINPUT4         LDA NMENUFLG
                CMP #4
                BCS NINPUT2X
                JSR INPUTCOLB
                INC NMENUFLG
                JMP INPUTCOLA
;
;
NINPUTCMP       CMP NMENUCTR
                BCC NINPTCMPA
                BNE NINPTCMPB
                CPX NMENUDIR
                BCC NINPTCMPA
                BNE NINPTCMPB
NINPTCMPA       CLC
                RTS
NINPTCMPB       SEC
                RTS
;
INPUTCOLA       LDA #NMENUCOL
                DAT $2C
INPUTCOLB       LDA #NPCOL
                LDY NMENUFLG
                STA (NMENUNPTR),Y
                RTS
;
;
BYTESTR         STX ZPA
                STY ZPA+1
                STA BTESTRDTC
                STA BTESTRDTC+1
                STA BTESTRDTC+2
                STA BTESTRDTC+3
                ORA #128
                STA BTESTRDTC+4
                LDX #0
BYTESTRA        SEC
                LDA ZPA
                SBC BTESTRDTA,X
                STA A
                LDA ZPA+1
                SBC BTESTRDTB,X
                BCC BYTESTRB
                STA ZPA+1
                LDA A
                STA ZPA
                INC BTESTRDTC,X
                BNE BYTESTRA
BYTESTRB        INX
                CPX #5
                BCC BYTESTRA
                RTS
;
BTESTRDTA       DAT 10000<,1000<,100,10,1
BTESTRDTB       DAT 10000>,1000>,0,0,0
;
;
BYTEASC         CLV
BYTEASCA        PHP
                LDA #'0'
                JSR BYTESTR
                LDX #BTESTRDTC<
                LDY #0
BYTEASCC        LDA BTESTRDTC,Y
                CMP #'0'
                BNE BYTEASCE
                PLP
                PHP
                BCC BYTEASCD
                INC NPSPALTE
                LDA #' '
                STA BTESTRDTC,Y
BYTEASCD        INX
                INY
                CPY #4
                BCC BYTEASCC
BYTEASCE        LDY #4
BYTEASCF        LDA BTESTRDTC,Y
                EOR #105
                EOR #38
                STA BTESTRDTC,Y
                DEY
                BPL BYTEASCF
                INY
                PLP
                BVS BYTEASCX
                JSR PRSTRING
BYTEASCX        RTS
;
;
BYTEWORT        LDA #0
                JSR BYTESTR
                JMP ZAHLPR
;
;
BYTEHEAD        BIT ZWEIERPOT+6
                SEC
                JMP BYTEASCA
;
;
ZAHLPR          LDX #0
ZAHLPRA         STX A
                LDA BTESTRDTC+1,X
                AND #127
                LDX ZAHLTXT
                LDY ZAHLTXT+1
                JSR GUPSTRING
                LDX A
                INX
                CPX #4
                BCC ZAHLPRA
                RTS
;
;
CMPTRACK        CMP #18
                BCC CMPTRACKA
                CMP #25
                BCC CMPTRACKB
                CMP #31
                BCC CMPTRACKC
                LDX #17
                DAT $2C
CMPTRACKA       LDX #21
                DAT $2C
CMPTRACKB       LDX #19
                DAT $2C
CMPTRACKC       LDX #18
                RTS
;
;
INCTUS          INC NSECTOR
                LDA NTRACK
                JSR CMPTRACK
                LDA NSECTOR
                STX NSECTOR
                CMP NSECTOR
                STA NSECTOR
                BCC INCSECTX
                INC NTRACK
                LDA NTRACK
                CMP #36
                BCS INCSECTX
                LDA #0
                STA NSECTOR
INCSECTB        CLC
INCSECTX        RTS
;
;
PFILL           LDY #0
PFILLA          STA (ZPA),Y
                INY
                BNE PFILLA
                INC ZPA+1
                DEX
                BNE PFILLA
                RTS
;
;
PCOPY           LDY #0
PCOPYA          LDA (ZPA),Y
                STA (ZPB),Y
                INY
                BNE PCOPYA
                INC ZPA+1
                INC ZPB+1
                DEX
                BNE PCOPYA
                RTS
;
;
SWAPCOPY        STA ZPA+1
                STY ZPB+1
                LDA #0
                STA ZPA
                STA ZPB
                TAY
SWAPCOPYA       LDA (ZPB),Y
                PHA
                LDA (ZPA),Y
                STA (ZPB),Y
                PLA
                STA (ZPA),Y
                INY
                BNE SWAPCOPYA
                INC ZPA+1
                INC ZPB+1
                DEX
                BNE SWAPCOPYA
                RTS
;
;
MULT8BIT        STA A
                STY B
                STX XREG
                LDA #8
                STA C
                LDX #0
                LDY #0
MULT8BITA       TXA
                ASL
                TAX
                TYA
                ROL
                TAY
                ASL A
                BCC MULT8BITB
                CLC
                TXA
                ADC B
                TAX
                TYA
                ADC #0
                TAY
MULT8BITB       DEC C
                BNE MULT8BITA
                TXA
                LDX XREG
                RTS
;
;
ZSDEL           LDA #255
                STA ZSDELFLG
                JSR COLDEL
                LDA #255
                STA ZSANIFLG
                LDA #0
                STA ZSMCFLG
                RTS
;
ZSFILL          LDA #0
                STA ZSANIFLG
                STA ZSDELFLG
                LDA #255
                JMP COLFILL
;
COLDEL          STA ZPC
                LDA #0
                TAX
                LDY #39
                BNE COLFILLIN
;
COLFILL         STA ZPC
                LDA #255
                LDX #19
                LDY #20
COLFILLIN       STA A
                STX B
                STY C
                LDA #20
                STA F
;
COLFILLA        LDA #CRAM<
                LDY #CRAM>
                LDX MOMVRAM
                STA ZPA
                STY ZPA+1
                STA ZPB
                STX ZPB+1
                LDA #15
                STA D
;
COLFILLB        LDA #1
                STA E
COLFILLC        LDX E
                LDY B,X
                LDA A
                BEQ COLFILLD
                LDA (ZPB),Y
                TAX
                LDA ZS1FARBDT,X
COLFILLD        STA (ZPA),Y
                DEC E
                BPL COLFILLC
                LDA ZPA
                CLC
                ADC #40
                STA ZPA
                STA ZPB
                BCC COLFILLE
                INC ZPA+1
                INC ZPB+1
COLFILLE        DEC D
                BNE COLFILLB
                LDA ZPC
                JSR STIMER
                INC B
                DEC C
                DEC F
                BNE COLFILLA
                RTS
;
;
WAITBUTTN       JSR JOYSTICK
                BNE WAITBUTTN
                PHP
WAITBUTNA       LDA CIA1
                AND #16
                BEQ WAITBUTNA
                PLP
                RTS
;
WAITSTICK       JSR JOYSTICK
                PHP
                BEQ WAITSTCKX
                DEX
                BPL WAITSTCKX
                PLP
                BNE WAITSTICK
                PHP
WAITSTCKX       JMP WAITBUTNA
;
;
GUPSTRING       JSR GETSTRING
                JMP PRSTRING
;
;
LOADMAP         LDA MAPFLG
                BNE LOADMAPX
                JSR LDCTRCHK
                BCC LOADMAPA
                JMP SETLDPAR
LOADMAPA        JSR LDMAPEXE
LOADMAPX        RTS
;
;
LDCTRCHK        LDX #1
LDCTRCHKA       LDA MAPCX32,X
                BMI LDCTRCHKB
                CMP #32
                BCS LDCTRCHKC
                DEX
                BPL LDCTRCHKA
                CLC
                RTS
;
LDCTRCHKB       DEC MAPSPALTE,X
                LDY #0
                LDA #31
                BNE LDCTRCHKD
LDCTRCHKC       INC MAPSPALTE,X
                LDY #1
                LDA #0
LDCTRCHKD       STA MAPCX32,X
                TXA
                BEQ LDCTRCHKX
                LDX #7
LDCTRCHKX       SEC
                RTS
;
;
SETLDPAR        LDA MAPZEILE
                STA LDZEILE,X
                LDA MAPSPALTE
                STA LDSPALTE,X
                LDA MAPCX128
                LSR
                LSR
                LSR
                LSR
                LSR
                STA LDRAMPLO,X
                LDA MAPCY128
                LSR
                LSR
                LSR
                LSR
                LSR
                STA LDRAMPHI,X
;
                TYA
                PHA
                ASL
                STA A
                TXA
                AND #4
                CLC
                ADC A
                TAY
                LDA #2
                STA A
SETLDPARA       LDA SETLDPDAT,Y
                PHA
                CLC
                ADC LDSPALTE,X
                STA LDSPALTE,X
                PLA
                CLC
                ADC LDRAMPLO,X
                BMI SETLDPARB
                CMP #4
                BCC SETLDPARC
                SBC #4
                DAT $2C
SETLDPARB       LDA #3
SETLDPARC       STA LDRAMPLO,X
                INX
                INY
                DEC A
                BNE SETLDPARA
                DEX
                DEX
;
                LDA #3
                STA LDBLOKCTR,X
                LDA #112
                STA LDCALLCTR,X
                CPX LDPTR
                BNE SETLDPARX
                LDA LDDIR,X
                BMI SETLDPARX
                LDA LDBYTECTR
                BEQ SETLDPARX
                LDA #0
                STA LDBYTECTR
                LDA EOMFLG
                BMI SETLDPARX
                JSR UNTALK
;
SETLDPARX       PLA
                STA LDDIR,X
                RTS
;
SETLDPDAT       DAT 255,0
                DAT 2,0
                DAT 0,255
                DAT 0,2
;
;
LDMAPEXE        LDY #2
LDMAPEXEA       LDX LDPTR
                LDA LDDIR,X
                BPL LDMAPEXEC
                TXA
                BEQ LDMAPEXEB
                LDA #0
                DAT $2C
LDMAPEXEB       LDA #7
                STA LDPTR
                DEY
                BNE LDMAPEXEA
                RTS
;
;
LDMAPEXEC       LDA LDBYTECTR
                BNE LDMAPEXEH
;
LDMAPEXED       LDA #1
                ORA LDBYTECTR
                STA LDBYTECTR
                LDA LDSPALTE,X
                CMP #20
                BCS LDMEXEDA
                LDA LDZEILE,X
                CMP #32
                BCC LDMAPEXEE
LDMEXEDA        LDA #VOID
                STA NSECTOR
                LDA #255
                STA EOMFLG
                BNE LDMAPEXEG
;
LDMAPEXEE       LDA #0
                STA EOMFLG
LDMAPEXEF       LDA LDZEILE,X
                LDY #20
                JSR MULT8BIT
                LDX LDPTR
                CLC
                ADC LDSPALTE,X
                TAX
                TYA
                ADC #0
                TAY
                JSR GETTUS
                STX NTRACK
                STY NSECTOR
                JSR EBLCKCHK
                JSR TALK
;
LDMAPEXEG       LDX LDPTR
                LDA LDRAMPLO,X
                TAY
                LDA LMEXEDATA,Y
                STA LDATRAM
                LDA LDRAMPHI,X
                TAY
                LDA LMEXEDATB,Y
                STA LDATRAM+1
;
LDMAPEXEH       DEC LDCALLCTR,X
LDMAPEXEI       JSR LDMAPEXE1
                BCC LDMAPEXEJ
                JSR SHIPCHK
                JSR STONESET
                LDX LDPTR
LDMAPEXEL       DEC LDBLOKCTR,X
                LDA LDBLOKCTR,X
                BMI LDMAPEXEK
                JSR LDMAPEXE2
                LDX LDPTR
                LDA LDCALLCTR,X
                BMI LDMAPEXED
                RTS
LDMAPEXEJ       LDA LDCALLCTR,X
                BMI LDMAPEXEI
                RTS
LDMAPEXEK       STA LDDIR,X
LDMAPEXEX       RTS
;
;
LDMAPEXE2       TXA
                BNE LDMEXE2A
                INX
LDMEXE2A        INC LDRAMPLO,X
                LDA LDRAMPLO,X
                CMP #4
                BCC LDMEXE2B
                LDA #0
                STA LDRAMPLO,X
LDMEXE2B        LDY LDPTR
                LDA LDBLOKCTR,Y
                BEQ LDMEXE2C
                INC LDSPALTE,X
                RTS
LDMEXE2C        SEC
                LDA LDSPALTE,X
                SBC #3
                STA LDSPALTE,X
                RTS
;
;
LDMAPEXE1       LDY #0
                LDA EOMFLG
                BMI LDMEXE1B
;
                BIT CIA2
                BVS LDMEXE1A
                CLC
                RTS
LDMEXE1A        JSR IECIN
                STA (LDATRAM),Y
                INY
                CPY #16
                BNE LDMEXE1A
                BEQ LDMEXE1C
;
LDMEXE1B        LDA NSECTOR
LDMEXE1BA       STA (LDATRAM),Y
                INY
                CPY #16
                BNE LDMEXE1BA
;
LDMEXE1C        CLC
                LDA LDATRAM
                ADC #64
                STA LDATRAM
                BCC LDMEXE1D
                INC LDATRAM+1
LDMEXE1D        CLC
                LDA LDBYTECTR
                AND #%11110000
                ADC #16
                STA LDBYTECTR
                RTS
;
LMEXEDATA       DAT $00,$10,$20,$30
LMEXEDATB       DAT $B0,$B4,$B8,$BC
;
EBLCKCHK        LDA ENDFLG
                BEQ EBLCKCHKX
                LDX #2
                LDA NTRACK
EBLCKCHKA       CMP ETRACK,X
                BEQ EBLCKCHKB
                DEX
                BPL EBLCKCHKA
                RTS
EBLCKCHKB       LDA NSECTOR
                CMP ESECTOR,X
                BNE EBLCKCHKX
;
                LDA #34
                STA NTRACK
                LDA CHGSECTOR,X
                STA NSECTOR
;
EBLCKCHKX       RTS
;
ETRACK          DAT 31,32,33
ESECTOR         DAT 1,4,7
CHGSECTOR       DAT 10,11,12
;
;
SHIPCHK         LDY #0
                DAT $2C
SHIPCHKIN       LDY #4
                LDA SHIPPOS,Y
                BMI SHIPCHKA
                CMP LDSPALTE,X
                BNE SHIPCHKA
                LDA SHIPPOS+2,Y
                CMP LDZEILE,X
                BNE SHIPCHKA
                STY YREG
                STX XREG
                LDA SHIPPOS+3,Y
                LDX SHIPPOS+1,Y
                JSR SHIPCHKB
                LDX XREG
                LDY YREG
SHIPCHKA        DEY
                BMI SHIPCHKIN
                RTS
;
SHIPCHKB        STX E
                LDX #0
                STX ZPA+1
                LDX #6
SHIPCHKC        ASL
                ROL ZPA+1
                DEX
                BNE SHIPCHKC
                CLC
                ADC LDATRAM
                STA ZPA
                LDA LDATRAM+1
                ADC ZPA+1
                SEC
                SBC #4
                STA ZPA+1
                LDA SHIPCHKDT,Y
                LDY E
                STA (ZPA),Y
                RTS
;
SHIPCHKDT       DAT MSHIPCHR,7,0,0,STEEDCHR
;
;
STONESET        LDA NTRACK
                AND #127
                CMP #33
                BNE STONESETX
                LDA NSECTOR
                AND #127
                CMP #6
                BNE STONESETX
                LDA MOUNTAINS
                BEQ STONESETX
;
                LDY #5
STONESETA       LSR
                BCC STONESETB
                PHA
                STY YREG
                LDX STNSETDTA,Y
                LDA STNSETDTB,Y
                LDY #1
                JSR SHIPCHKB
                PLA
                LDY YREG
STONESETB       DEY
                BPL STONESETA
STONESETX       RTS
;
STNSETDTA       DAT 4,2,2,4,6,6
STNSETDTB       DAT 9,10,12,13,12,10
;
;
GETMAP          SEC
                LDA PLRPOSX
                SBC ATTACKSPA
                STA PLRPOSX
                AND #31
                STA MAPCX32
                STA MAPCX128
                LDA PLRPOSX+1
                SBC #0
                STA PLRPOSX+1
                SEC
                LDA PLRPOSY
                SBC ATTACKZEI
                STA PLRPOSY
                AND #31
                STA MAPCY32
                STA MAPCY128
                LDA PLRPOSY+1
                SBC #0
                STA PLRPOSY+1
                LDX #5
GETMAPA         LSR PLRPOSX+1
                ROR PLRPOSX
                LSR PLRPOSY+1
                ROR PLRPOSY
                DEX
                BNE GETMAPA
                LDA PLRPOSX
                STA MAPSPALTE
                LDA PLRPOSY
                STA MAPZEILE
;
GETMAPIN        LDA #0
                STA GETMAPCTR
GETMAPB         LDA #0
                STA LDRAMPLO+7
                STA LDCALLCTR+7
                STA LDBYTECTR
                LDA #3
                STA LDBLOKCTR+7
                LDA GETMAPCTR
                STA LDRAMPHI+7
                LDA MAPSPALTE
                STA LDSPALTE+7
                LDA GETMAPCTR
                CMP #3
                BEQ GETMAPC
                CLC
                ADC MAPZEILE
                JMP GETMAPD
GETMAPC         LDX MAPZEILE
                DEX
                TXA
GETMAPD         STA LDZEILE+7
                LDA #1
                STA LDDIR+7
                JSR LDMAPEXE
                INC GETMAPCTR
                LDA GETMAPCTR
                CMP #4
                BCC GETMAPB
                RTS
;
;
GETTUS          STX A
                STY B
                LDX #0
GETTUSA         LDA B
                CMP GETTSDATB,X
                BCC GETTUSB
                BNE GETTUSC
                LDA A
                CMP GETTSDATA,X
                BCS GETTUSC
GETTUSB         INX
                CPX #3
                BNE GETTUSA
;
GETTUSC         SEC
                LDA A
                SBC GETTSDATA,X
                STA A
                LDA B
                SBC GETTSDATB,X
                STA B
                LDA GETTSDATD,X
                STA C
                LDA GETTSDATC,X
                TAX
                BEQ GETTUSX
;
GETTUSD         LDA B
                BNE GETTUSE
                LDA A
                CMP C
                BCC GETTUSX
GETTUSE         INX
                SEC
                LDA A
                SBC C
                STA A
                BCS GETTUSD
                DEC B
                BPL GETTUSD
;
GETTUSX         TAY
                RTS
;
GETTSDATA       DAT 598<,490<,357<,0
GETTSDATB       DAT 598>,490>,357>,0
GETTSDATC       DAT 31,25,18,1
GETTSDATD       DAT 17,18,19,21
;
;A/X
;
SPRBITPOS       TAY
                LDA A
                PHA
                LDA B
                PHA
                TYA
                PHA
;
                TXA ; A-X
                JSR SBITPOS2
                STA A
                JSR SBITPOS1
                STA B
;
                PLA
                TAX
                JSR SBITPOS2
                SEC
                SBC A
                STA A
                JSR SBITPOS1
                SEC
                SBC B
                TAX
                LDY A
                PLA
                STA B
                PLA
                STA A
                RTS
;
;
SBITPOS1        CLC
                LDA ZWEIERPOT,X
                AND V1+1
                BEQ SBITPOS1A
                SEC
SBITPOS1A       LDA V1+3,Y
                ROR
                JMP SBITPOS2A
;
;
SBITPOS2        ASL
                TAY
                LDA V1+4,Y
                LSR
SBITPOS2A       LSR
                LSR
                LSR
                RTS
;
; IN X
;
NEARSPR         LDX #7
NEARSPRA        STX AKTSPRITE
                LDA SMTYP,X
                BMI NEARSPRB
                LDA #0
                JSR SPRBITPOS
                STX SATTPOSX
                STY SATTPOSY
                LDX AKTSPRITE
                LDA SATTPOSY
                BEQ NEARSPRC
                CMP #1
                BEQ NEARSPRC
                CMP #255
                BEQ NEARSPRC
NEARSPRB        DEX
                BNE NEARSPRA
                RTS
;
NEARSPRC        LDA SATTPOSX
                BEQ NEARSPRX
                CMP #1
                BEQ NEARSPRX
                CMP #255
                BNE NEARSPRB
NEARSPRX        RTS
;
;
SETWPNSHP       LDA V2
                AND #%11111001
                STA V2
                LDA #3
                STA MOMSKILL
                LDA WSKILLS+5
                STA WSKILLS+13
                LDA WSKILLS+12
                STA WSKILLS+14
                LDA WSKILLS+2
                STA WSKILLS+15
                LDA MOMWEAPON
                CMP #16
                BCS SETWSHPX
                TAY
                LDA WPNSHPDT,Y
                STA V2+27+1
                LDA WPNCOLDT,Y
                AND #15
                STA V2+19+1
                LDA WPNXPSDT,Y
                STA V2+3+2
                LDA WPNYPSDT,Y
                STA V2+4+2
                LDA V2
                ORA #2
                STA V2
                LDA WSKILLS,Y
                STA MOMSKILL
                LDA WPNCOLDT,Y
                BPL SETWSHPX
                AND #127
                LSR
                LSR
                LSR
                LSR
                LSR
                TAY
                LDA WPNSHPDTB,Y
                STA V2+27+2
                LDA WPNCOLDTB,Y
                STA V2+19+2
                LDA WPNXPSDTB,Y
                STA V2+3+4
                LDA WPNYPSDTB,Y
                STA V2+4+4
                LDA V2
                ORA #4
                STA V2
;
SETWSHPX        LDA MOMWEAPON
                CMP #16
                BCS SETWSHPA
                CMP #13
                BCC SETWSHPA
                LDA #1
                DAT $2C
SETWSHPA        LDA #0
                STA MEQUIPFLG
                JMP PRSKILL
;
WPNSHPDT        DAT 25,26,27,28
                DAT 29,30,31,32
                DAT 33,34,35,36
                DAT 37,30,37,27
;
WPNCOLDT        DAT 1,7,1,137
                DAT 1,1,3,131
                DAT 140,163,12,140
                DAT 193,1,193,1
;
WPNXPSDT        DAT 40,30,42,59
                DAT 45,39,62,59
                DAT 59,59,26,59
                DAT 38,39,38,42
;
WPNYPSDT        DAT 191,198,187,178
                DAT 195,192,197,178
                DAT 178,176,199,178
                DAT 193,192,193,187
;
WPNSHPDTB       DAT 38,39,40
WPNCOLDTB       DAT 9,3,1
WPNXPSDTB       DAT 59,59,60
WPNYPSDTB       DAT 199,197,205
;
;
SETARMSHP       LDA MOMARMOR
                CMP #8
                BCC SETASHPIN
                LDA #8
                STA MOMARMOR
                LDA #20
                BNE SETASHPB
SETASHPIN       AND #3
                STA A
                ASL
                ASL
                CLC
                ADC A
SETASHPB        TAY
                STA V2+27
                LDA ARMCOLDTA,Y
                STA V2+19
                INY
                TYA
                LDX #4
SETASHPC        STA V2+27,X
                LDA ARMCOLDTA,Y
                STA V2+19,X
                INY
                TYA
                INX
                CPX #8
                BCC SETASHPC
                LDY MOMARMOR
                LDA SHAPE
                BNE SETASHPD
                LDA ARMCOLDTB,Y
                STA SMCOL
                STA V1+19
;
SETASHPD        LDA V2
                CPY #8
                BCS SETASHPA
                CPY #4
                BCC SETASHPA
                ORA #%00001000
                DAT $2C
SETASHPA        AND #%11110111
                STA V2
                RTS
;
ARMCOLDTA       DAT 11,8,15,0,12
                DAT 9,9,8,9,9
                DAT 11,12,6,2,9
                DAT 11,12,3,11,11
                DAT 11,10,10,1,10
;
ARMCOLDTB       DAT 11,9,2,12,11,9,2,12,10
;
;
PRSKILL         LDA MOMSKILL
                AND #3
                ASL
                ASL
                TAX
PRSKILLC        LDY #0
PRSKILLB        LDA PRSKILLDT,X
                STA VRAM3+955,Y
                LDA #13
                STA CRAM+955,Y
                INX
                INY
                CPY #4
                BCC PRSKILLB
                RTS
;
PRSKILLDT       DAT 118,36,110,113
                DAT 118,36,113,108
                DAT 118,36,115,113
                DAT 118,109,108,108
;
;
SHADERGT        BIT SHADEFL
                BMI SHADERGTX
                PHA
                STX XREG
                STY YREG
;
                LDX ZEILENCTR
                CPY ATTACKSPA
                BNE SHADERGTB
;
SHADERGTA       CPX ATTACKZEI
                BEQ SHADERGTZ
                LDA ZPC+1
                PHA
                LDA ZPC
                PHA
                LDA MAPPRFLG
                BNE SHDERGTAC
                INX
SHDERGTAA       JSR SHADEEXEU
                JSR SHDEZPSB
                DEX
                BPL SHDERGTAA
                BMI SHDERGTAX
SHDERGTAC       JSR SHADEEXEU
                JSR SHDEZPAD
                INX
                CPX #16
                BCC SHDERGTAC
SHDERGTAX       PLA
                STA ZPC
                PLA
                STA ZPC+1
                JMP SHADERGTZ
;
SHADERGTB       CPX ATTACKZEI
                BNE SHADERGTC
                JSR SHADEEXER
                JSR SHDEZPSB
                JSR SHADEEXER
                JMP SHADERGTZ
;
SHADERGTC       LDA MAPPRFLG
                BNE SHDERGTCC
                INX
SHDERGTCA       JSR SHADEEXER
                JSR SHDEZPSB
                DEX
                BPL SHDERGTCA
                BMI SHADERGTZ
SHDERGTCC       JSR SHADEEXER
                JSR SHDEZPAD
                INX
                CPX #16
                BCC SHDERGTCC
;
SHADERGTZ       LDY YREG
                LDX XREG
                PLA
SHADERGTX       RTS
;
;
SHADELFT        BIT SHADEFL
                BMI SHADELFTX
                PHA
                STX XREG
                STY YREG
;
                LDX ZEILENCTR
                CPX ATTACKZEI
                BNE SHADELFTB
                JSR SHADEEXEL
                JSR SHDEZPSB
                JSR SHADEEXEL
                JMP SHADELFTZ
;
SHADELFTB       LDA MAPPRFLG
                BNE SHDELFTBC
                INX
SHDELFTBA       JSR SHADEEXEL
                JSR SHDEZPSB
                DEX
                BPL SHDELFTBA
                BMI SHADELFTZ
SHDELFTBC       JSR SHADEEXEL
                JSR SHDEZPAD
                INX
                CPX #16
                BCC SHDELFTBC
;
SHADELFTZ       LDY YREG
                LDX XREG
                PLA
SHADELFTX       RTS
;
;
SHADEEXER       LDA SHADECHR
                LDY YREG
SHADEXERA       STA (ZPC),Y
                INY
                CPY #40
                BCC SHADEXERA
                RTS
;
SHADEEXEL       LDA SHADECHR
                LDY YREG
SHADEXELA       STA (ZPC),Y
                DEY
                BPL SHADEXELA
                RTS
;
SHADEEXEU       LDA SHADECHR
                LDY YREG
                STA (ZPC),Y
                INY
                STA (ZPC),Y
                RTS
;
SHDEZPAD        LDA ZPC
                CLC
                ADC #40
                STA ZPC
                BCC SHDEZPADX
                INC ZPC+1
SHDEZPADX       RTS
;
SHDEZPSB        LDA ZPC
                SEC
                SBC #40
                STA ZPC
                BCS SHDEZPADX
                DEC ZPC+1
                RTS
;
;
MAPPRINT        LDA #7
                STA SCROLLFL
MAPPRINTA       JSR MPEXE
                DEC SCROLLFL
                BPL MAPPRINTA
                RTS
;
;
SCRPRINT        TXA
                PHA
                JSR MPEXE
                PLA
                TAX
                RTS
;
;
MPEXE           LDA MAPPTR
                LDY MAPPTR+1
                STA MPEXEMPTA+1
                STY MPEXEMPTA+2
                STA MPEXEMPTB+1
                STY MPEXEMPTB+2
                LDA MAPPRVR
                LDY MAPPRVR+1
                STA ZPA
                STY ZPA+1
                CLC
                ADC #40
                STA ZPB
                BCC MPEXEA
                INY
MPEXEA          STY ZPB+1
;
                LDA CFILLCHR
                BIT MAPOUTFLG
                BPL MPEXEG
                AND #127
                DAT $2C
MPEXEG          ORA #128
                STA CFILLCHR
                LDA MAPPRFLG
                BEQ MPEXEE
                LDA ZPA
                STA ZPC
                LDA ZPA+1
                STA ZPC+1
                BNE MPEXERGT
MPEXEE          LDA ZPB
                STA ZPC
                LDA ZPB+1
                STA ZPC+1
;
MPEXERGT        LDX SPALTCTR
                LDY SPALTPTR
MPEXERGTI       LDA (ZPB),Y
                CMP SHADECHR
                BNE MPEXERGTH
                CPY ATTACKSPA
                BNE MPEXELFT
                INY
                BNE MPEXERGTG
MPEXERGTH       LDA CFILLCHR
                BPL MPEXERGTF
MPEXEMPTA       LDA $B000,X
                BPL MPEXERGTF
                JSR SHADERGT
MPEXERGTF       ASL
                ASL
                BIT ZEILENCTR
                BMI MPEXERGTA
                PHA
                STA (ZPA),Y
MPEXERGTC       INY
                CPY #40
                BCS MPEXERGTE
                ORA #1
                STA (ZPA),Y
MPEXERGTE       PLA
                DEY
MPEXERGTA       ORA #2
                STA (ZPB),Y
MPEXERGTD       INY
                CPY #40
                BCS MPEXELFT
                ORA #3
                STA (ZPB),Y
MPEXERGTG       INX
                CPX #64
                BCC MPEXERGTB
                LDX #0
                LDA MAPFLG
                BEQ MPEXERGTB
                LDA CFILLCHR
                AND #63
                STA CFILLCHR
MPEXERGTB       INY
                CPY #40
                BCC MPEXERGTI
;
MPEXELFT        LDA CFILLCHR
                BIT MAPOUTFLG
                BPL MPEXEH
                AND #127
                DAT $2C
MPEXEH          ORA #128
                STA CFILLCHR
                LDA MAPPRFLG
                BEQ MPEXEF
                LDA ZPA
                STA ZPC
                LDA ZPA+1
                STA ZPC+1
                BNE MPEXELFTF
MPEXEF          LDA ZPB
                STA ZPC
                LDA ZPB+1
                STA ZPC+1
;
MPEXELFTF       LDX SPALTCTR
                DEX
                BPL MPEXELFTD
                LDX #63
                LDA MAPFLG
                BEQ MPEXELFTD
                LDA CFILLCHR
                AND #63
                STA CFILLCHR
MPEXELFTD       LDY SPALTPTR
                BEQ MPEXEC
                BMI MPEXEC
                DEY
MPEXELFTI       LDA (ZPB),Y
                CMP SHADECHR
                BEQ MPEXEC
MPEXELFTG       LDA CFILLCHR
                BPL MPEXELFTE
MPEXEMPTB       LDA $B000,X
                BPL MPEXELFTE
                JSR SHADELFT
MPEXELFTE       ASL
                ASL
                BIT ZEILENCTR
                BMI MPEXELFTA
                ORA #1
                STA (ZPA),Y
                DEY
                BMI MPEXELFTB
                AND #254
                STA (ZPA),Y
MPEXELFTB       INY
MPEXELFTA       ORA #3
                STA (ZPB),Y
                DEY
                BMI MPEXEC
                AND #254
                STA (ZPB),Y
                DEX
                BPL MPEXELFTC
                LDX #63
                LDA MAPFLG
                BEQ MPEXELFTC
                LDA CFILLCHR
                AND #63
                STA CFILLCHR
MPEXELFTC       DEY
                BPL MPEXELFTI
;
MPEXEC          LDA MAPPRFLG
                BNE MPEXED
                DEC ZEILENCTR
                DEC ZEILENCTR
                JMP NEXTPRPTR
;
MPEXED          INC ZEILENCTR
                INC ZEILENCTR
MPEXEX          JMP NEXTPRPTR
;
;
GETPRPTR        LDA MAPCX128
                CLC
                ADC ATTACKSPA
                AND #127
                LSR
                PHP
                LDX ATTACKSPA
                PLP
                BCC GETPRPTRA
                ADC #0
                AND #63
                INX
GETPRPTRA       STX SPALTPTR
                STA SPALTCTR
                LDA ATTACKZEI
                STA ZEILENCTR
                LDA #0
                STA MAPPRFLG
;
;
NEXTPRPTR       LDA ZEILENCTR
                BPL NXTPRPTRC
                CMP #255
                BEQ NXTPRPTRD
                LDA ATTACKZEI
                CLC
                ADC #2
                STA ZEILENCTR
                INC MAPPRFLG
                BPL NXTPRPTRC
NXTPRPTRD       INC ZEILENCTR
;
NXTPRPTRC       LDA #0
                STA MAPPTR+1
                STA MAPOUTFLG
                LDA ZEILENCTR
                CLC
                ADC MAPCY128
                BPL NXTPRPTRE
                LDY MAPFLG
                BEQ NXTPRPTRE
                DEC MAPOUTFLG
NXTPRPTRE       AND #127
                LSR
                PHP
                LDY #6
NXTPRPTRA       ASL
                ROL MAPPTR+1
                DEY
                BNE NXTPRPTRA
                STA MAPPTR
                CLC
                LDA #MAPRAM>
                ADC MAPPTR+1
                STA MAPPTR+1
;
                LDA ZEILENCTR
                ASL
                TAX
                PLP
                BCC NXTPRPTRB
                DEX
                DEX
                DEC ZEILENCTR
                BPL NXTPRPTRB
                LDA #$D8
                STA MAPPRVR
                LDX NEXTVRAM
                DEX
                STX MAPPRVR+1
                BNE NXTPRPTRX
NXTPRPTRB       LDA GPRPTRDAT,X
                STA MAPPRVR
                LDA GPRPTRDAT+1,X
                CLC
                ADC NEXTVRAM
                STA MAPPRVR+1
;
NXTPRPTRX       RTS
;
GPRPTRDAT       DAT 0,0,40,0,80,0,120,0
                DAT 160,0,200,0,240,0
                DAT 280,320,360,400,440
                DAT 480,520,560,600
;
;
CLRNVRAM        LDA #0
                LDY NEXTVRAM
                STA ZPA
                STY ZPA+1
                LDX #4
                JMP PFILL
;
;
MAPPRCOL        LDA ZSDELFLG
                BMI MAPPRCOLX
                LDA ATTACKFLG
                BEQ MAPPRCOLE
                LDX MOMVRAM
                DAT $2C
MAPPRCOLE       LDX NEXTVRAM
                DEX
                LDA #255
                LDY #CRAM-1>
                STA MAPPRCOLB+1
                STA MAPPRCOLC+1
                STX MAPPRCOLB+2
                STY MAPPRCOLC+2
                LDA #3
                STA A
MAPPRCOLA       LDY #200
MAPPRCOLB       LDX $FFFF,Y
                LDA ZS1FARBDT,X
MAPPRCOLC       STA $FFFF,Y
                DEY
                BNE MAPPRCOLB
                CLC
                LDA MAPPRCOLB+1
                ADC #200
                STA MAPPRCOLB+1
                STA MAPPRCOLC+1
                BCC MAPPRCOLD
                INC MAPPRCOLB+2
                INC MAPPRCOLC+2
MAPPRCOLD       DEC A
                BNE MAPPRCOLA
MAPPRCOLX       RTS
;
;
SPELLCOPY       LDA MOMSPELL
                CMP #10
                BCC SPELLCPYC
                LDA V3
                AND #254
                STA V3
                RTS
SPELLCPYC       TAX
                LDA SPELLIDAT,X
                STA V3+15
                TXA
                TAY
                LDX #SPLSHPRAM<
                JSR CTRTORAM
                LDA ZPA+1
                SEC
                SBC #MAPRAM>
                CLC
                ADC #SPLSHPRAM>
                STA ZPA+1
                LDY #63
SPELLCPYB       LDA (ZPA),Y
                STA SPELLSHPE,Y
                DEY
                BPL SPELLCPYB
                LDA V3
                ORA #1
                STA V3
                RTS
;
;
SETPLRSPR       LDA #0
                STA ATTACKFLG
                LDA #18
                STA ATTACKSPA
                LDA #6
                STA ATTACKZEI
                LDA #175
                STA V1+3
                LDA #102
                STA V1+4
                LDA V1+1
                AND #%11111110
                STA V1+1
                RTS
;
;
SETVOICE1       CLC
                BCC SETVOICEA
SETVOICE2       SEC
SETVOICEA       STA SETVCEDAT
                TYA
                PHA
                TXA
                PHA
                LDX #0
                BCC SETVOICEB
                LDX #32
SETVOICEB       LDY SETVCEDAT
                LDA SNDPRIOR,Y
                STA SETVCEDAT+1
                LDY STYP,X
                BMI SETVOICEC
                LDA SNDPRIOR,Y
                CMP SETVCEDAT+1
                BCS SETVOICEX
                LDA #255
                STA SNDCTR,X
SETVOICEC       LDA SETVCEDAT
                STA STYP,X
SETVOICEX       PLA
                TAX
                PLA
                TAY
                RTS
;
SETVCEDAT       DAT 0,0
;
SNDPRIOR        DAT 0,0,0,0,2,2,2,1,1,1,2,1,2,1
;
;
PLPOSCMP        BCS PLPCMPIN
                LDA ATTACKFLG
                BEQ PLPOSCMPA
                LDA PLRDIR
                TAY
                LSR
                TAX
                LDA ATTACKZEI,X
                CMP PLPOSCDAT,Y
                BEQ PLPOSCMPX
;
PLPOSCMPA       LDA PLKOLLFL
                BEQ PLPOSCMPZ
                LDA SHAPE
                BNE PLPOSCMPB
                LDA PLRRAM1 ;MANN
                JSR FREECHK
                BCC PLPCMPAA
                ASL
                BMI PLPOSCMPX
PLPCMPAA        LDA PLRRAM2
                JSR FREECHK
                BCC PLPCMPIN
                ASL
                BMI PLPOSCMPX
PLPCMPIN        LDA PLRRAM1
                CMP PLRRAM2
                BEQ PLPCMPA
                LDX #0
                JSR PLPOSC1
PLPCMPA         LDA PLRRAM2
                LDX #1
                JSR PLPOSC1
PLPOSCMPZ       CLC
                RTS
PLPOSCMPX       SEC
                RTS
;
PLPOSCMPB       CMP #1
                BNE PLPOSCMPC
                TAX
                LDA PLRRAM1
                CMP PLRRAM2    ;SCHIFF
                BNE PLPCMPBA
                DEX
PLPCMPBA        LDA MAPFLG
                BEQ PLPCMPBD
                LDA #PPCMPBDTB<
                STA ZPB
                LDA #PPCMPBDTB>
                STA ZPB+1
                LDY #1
                BNE PLPCMPBB
PLPCMPBD        LDA #PPCMPBDTA<
                STA ZPB
                LDA #PPCMPBDTA>
                STA ZPB+1
                LDY #15
PLPCMPBB        LDA PLRRAM1,X
                AND #63
                CMP (ZPB),Y
                BEQ PLPCMPBC
                DEY
                BPL PLPCMPBB
                BIT SHPDAM
                BMI PLPCMPBX
                DEC SHPDAMCTR
                LDA SHPDAM
                ORA #128
                STA SHPDAM
PLPCMPBX        SEC
                RTS
PLPCMPBC        DEX
                BPL PLPCMPBA
                BMI PLPCMPIN
;
PPCMPBDTA       DAT WASSER,OWASSER,LWASSER,RWASSER,WBRIDGE,SBRIDGE,VOID
                DAT 47,48,51,52,53,56,57,58,59
PPCMPBDTB       DAT WASSER,VOID
;
PLPOSCMPC       LDA PLRRAM1 ;STUTE
                AND #63
                CMP #VOID
                BNE PLPCMPCB
PLPCMPCA        JMP PLKOL6
PLPCMPCB        LDA PLRRAM2
                AND #63
                CMP #VOID
                BEQ PLPCMPCA
                CLC
                RTS
;
PLPOSCDAT       DAT 0,11,0,36
;
;
PLPOSC1         AND #63
                TAX
                LDA ZSKOLDAT,X
                AND #15
                CMP #8
                BCS PLPOSC1X
                ASL
                TAX
                LDA PLPOSDAT,X
                STA PLPOSC1A+1
                LDA PLPOSDAT+1,X
                STA PLPOSC1A+2
PLPOSC1A        JSR PLKOL0
PLPOSC1X        RTS
;
PLPOSDAT        DAT PLPOSC1X,PLKOL0,PLKOL1,PLKOL2,PLKOL3,PLKOL4,PLKOL5,PLKOL6
;
;
PLKOL0          LDA SHAPE
                BNE PLKOL0X
                LDA PLRRAM1
                AND PLRRAM2
                AND #64
                BEQ PLKOL0X
                LDA #2
                LDX #0
                SEC
                JSR CALCABI
                LDA #2
                LDX #2
                SEC
                JSR CALCABI
                LDA #1
                LDX #3
                SEC
                JSR CALCABI
PLKOL0X         RTS
;
;
PLKOL1          LDA ARTEFAKTS
                AND #%01000000
                BNE PLKOL1X
                LDA SICKPTR
                BNE PLKOL1X
                LDA RANDOM
                CMP #64
                BCS PLKOL1X
                LDA RESISTCTR
                SEC
                SBC #5
                STA RESISTCTR
                BCS PLKOL1A
                LDA #0
                STA RESISTCTR
                LDA #1
                STA SICKPTR
                LDA #5
                JMP STATPRINT
PLKOL1A         CMP #10
                BCS PLKOL1X
                LDX ICN5R2TXT
                LDY ICN5R2TXT+1
                LDA #1
                JSR GUPSTRING
PLKOL1X         RTS
;
;
PLKOL2          LDA #0
                DAT $2C
;
PLKOL3          LDA #2
                DAT $2C
;
PLKOL4          LDA #3
;
                LDX SOGCTR
                BEQ PLKOL4A
                BPL PLKOL4X
PLKOL4A         STA SOGFLG
                LDA #2
                STA SOGCTR
PLKOL4X         JMP PLKOL0
;
PLKOL5          LDA ARTEFAKTS
                AND #%00100000
                BNE PLKOL5X
                LDA #3
                LDX #3
                SEC
                JSR CALCABI
                LDA #3
                LDX #2
                SEC
                JSR CALCABI
PLKOL5X         RTS
;
;
PLKOL6          LDA #4
                JMP GAMEEND
;
;
FREECHK         PHA
                AND #63
                TAX
                CPX FREECHR
                BNE FREECHKB
                LDY FREECTR
                BEQ FREECHKB
                DEC FREECTR
                PLA
                CLC
                RTS
FREECHKB        LDY #255
                STY FREECHR
                LDA ARTEFAKTS
                AND #%00100000 ;A O HI
                BEQ FREECHKZ
                LDA MAPFLG
                BEQ FREECHKA
                CPX #33
                BEQ FREECHKX
                BNE FREECHKZ
FREECHKA        CPX #19
                BCC FREECHKZ
                CPX #27
                BCS FREECHKZ
FREECHKX        PLA
                CLC
                RTS
FREECHKZ        PLA
                SEC
                RTS
;
;
SEARCHEXE       LDA MAPFLG
                BNE CSEARCH
;
                JSR RIGHTPOS
                BCS MSEARCH
                JSR RAMPOS
                LDA #6
                STA A
                LDY #0
                LDA (ZPA),Y
                AND #63
                CMP #MSHIPCHR
                BEQ MECHKX
                INC A
                CMP #STEEDCHR
                BEQ MECHKX
;
MSEARCH         JSR MAPPOS
                LDA #4
                STA A
MECHKA          LDA A
                TAX
                ASL
                TAY
                LDA MECHKDTA,Y
                STA ZPA
                LDA MECHKDTA+1,Y
                STA ZPA+1
                LDA MECHKDTB,X
                STA B
                LDX #0
;
MECHKB          LDY #3
                LDA (ZPA),Y
                BMI MECHKD
MECHKC          LDA (ZPA),Y
                CMP PLRPOSX,Y
                BNE MECHKD
                DEY
                BPL MECHKC
MECHKX          LDA A
                RTS
;
MECHKD          CLC
                LDA ZPA
                ADC #4
                STA ZPA
                LDA ZPA+1
                ADC #0
                STA ZPA+1
                INX
                DEC B
                BNE MECHKB
                DEC A
                BPL MECHKA
                LDA A
                RTS
;
;
CSEARCH         JSR RIGHTPOS
                BCS CSEARCHA
                JSR RAMPOS
                LDY #0
                LDA (ZPA),Y
                AND #63
                CMP #CSHIPCHR
                BEQ CSEARCHC
                CMP #MAP
                BEQ CSEARCHD
                CMP #KLBUDDHA
                BNE CSEARCHA
                LDA #9
                DAT $2C
CSEARCHD        LDA #8
                DAT $2C
CSEARCHC        LDA #6
                TAX
                RTS
;
CSEARCHA        JSR MAPPOS
                LDA CMFPOS
                BMI CECHKB
                CMP PLRPOSX
                BNE CECHKB
                LDA CMFPOS+1
                CMP PLRPOSY
                BNE CECHKB
                LDA #5
                RTS
;
CECHKB          LDX #9
                LDY #36
CECHKBA         LDA ARTPOS+3,Y
                BPL CECHKBB
                LDA ARTPOS+2,Y
                CMP CITYNR
                BNE CECHKBB
                LDA ARTPOS+1,Y
                CMP PLRPOSY
                BNE CECHKBB
                LDA ARTPOS,Y
                CMP PLRPOSX
                BNE CECHKBB
                LDA #3
                RTS
CECHKBB         DEY
                DEY
                DEY
                DEY
                DEX
                BPL CECHKBA
                TXA
                RTS
;
;
MECHKDTA        DAT CPOSRAM,GPOSRAM,DPOSRAM,ARTPOS,SPELLPOS
MECHKDTB        DAT 41,13,6,10,10
;
;
MAPPOS          LDA MAPFLG
                BNE CITYPOS
;
MAPPOSA         LDA #32
                LDY MAPSPALTE
                JSR MULT8BIT
                ORA MAPCX32
                CLC
                ADC ATTACKSPA
                STA PLRPOSX
                BCC MAPPOSB
                INY
MAPPOSB         STY PLRPOSX+1
                LDA #32
                LDY MAPZEILE
                JSR MULT8BIT
                ORA MAPCY32
                CLC
                ADC ATTACKZEI
                STA PLRPOSY
                BCC MAPPOSC
                INY
MAPPOSC         STY PLRPOSY+1
                RTS
;
;
CITYPOS         LDA MAPCX128
                CLC
                ADC ATTACKSPA
                STA PLRPOSX
                LDA MAPCY128
                CLC
                ADC ATTACKZEI
                STA PLRPOSY
                LDA #0
                STA PLRPOSX+1
                STA PLRPOSY+1
                RTS
;
;
MAPSWITCH       TXA
                PHA
                LDA ZSANIFLG
                PHA
                LDA ENEMYFLG
                PHA
                LDA #255
                STA ZSANIFLG
                LDA #0
                STA ENEMYFLG
                STA SOUNDFLG
                STA MAPSWFLG
MAPSWA          LDA MAPSWFLG
                BEQ MAPSWA
                LDA NEXTVRAM
                STA MOMVRAM
                TYA
                STA SCRBITZ,X
                LSR MONSCRFLG
                BCS MAPSWB
                LDA PLRDIR
                STA SPRSCRFLG
MAPSWB          JSR MAPPRCOL
                LDA NEXTVRAM
                CMP #VRAM1>
                BNE MAPSWC
                LDA #VRAM2>
                DAT $2C
MAPSWC          LDA #VRAM1>
                STA NEXTVRAM
                LDA #1
                STA SOUNDFLG
                PLA
                STA ENEMYFLG
                PLA
                STA ZSANIFLG
                PLA
                TAX
                RTS
;
;
GETPOSPTR       LDA MAPFLG
                BEQ GETPOSPTX
                LDA INITFLG
                BEQ GETPOSPTA
                BMI GETPOSPTC
                LDA PLRPOSX
                LDY PLRPOSY
                JMP GETPOSPTB
GETPOSPTC       LDA CMFPOS
                LDY CMFPOS+1
                JMP GETPOSPTB
;
GETPOSPTA       LDA SHAPE
                BEQ GETPOSPTD
                LDA CITYNR
                ASL
                TAX
                LDA GTPSPTDT,X
                STA CPLRPOS
                LDA GTPSPTDT+1,X
                STA CPLRPOS+1
GETPOSPTD       LDA CPLRPOS
                LDY CPLRPOS+1
GETPOSPTB       SEC
                SBC ATTACKSPA
                STA MAPCX128
                AND #31
                STA MAPCX32
                TYA
                SEC
                SBC ATTACKZEI
                STA MAPCY128
                AND #31
                STA MAPCY32
                LDA #0
                STA MAPZEILE
                STA MAPSPALTE
GETPOSPTX       RTS
;
GTPSPTDT        DAT 54,24
                DAT 122,24
                DAT 86,44
                DAT 46,66
                DAT 88,124
                DAT 88,86
                DAT 20,68
                DAT 88,10
                DAT 28,28
                DAT 38,22
                DAT 30,20
                DAT 26,76
                DAT 48,88
                DAT 102,88
                DAT 126,0
                DAT 20,108
                DAT 32,16
                DAT 118,8
                DAT 8,114
                DAT 58,0
                DAT 36,34
                DAT 48,56
                DAT 44,122
                DAT 56,116
                DAT 74,64
                DAT 78,86
                DAT 32,24
                DAT 32,24
                DAT 50,6
                DAT 42,6
                DAT 114,68
                DAT 64,108
                DAT 110,82
                DAT 106,16
                DAT 104,78
                DAT 34,46
                DAT 44,108
                DAT 68,60
                DAT 26,78
                DAT 100,32
;
;
CLOCK           LDX #0
CLOCKA          LDA MINUTE,X
                CMP CLOCKDAT,X
                BCC CLOCKB
                SEC
                SBC CLOCKDAT,X
                STA MINUTE,X
                INC MINUTE+1,X
                LDY #1
                JSR CLOCKEXE
                JMP CLOCKA
CLOCKB          INX
                CPX #4
                BCC CLOCKA
                JMP PCLOCK
;
CLOCKDAT        DAT 60,24,31,12
;
;
CLOCKEXE        LDA CLOCKEDTA,X
                STA CLOCKEJMP+1
                LDA CLOCKEDTB,X
                STA CLOCKEJMP+2
CLOCKEA         TXA
                PHA
                TYA
                PHA
CLOCKEJMP       JSR CLOCKE0
                PLA
                TAY
                PLA
                TAX
                DEY
                BNE CLOCKEA
                RTS
;
CLOCKEDTA       DAT CLOCKE0<,CLOCKE1<,CLOCKE2<,CLOCKE3<
CLOCKEDTB       DAT CLOCKE0>,CLOCKE1>,CLOCKE2>,CLOCKE3>
;
CLOCKE0         JSR PLRSLEEP ;STD
                JSR PLRHUNGER
                JSR PLRTSTR
                JSR HITREST
                JSR PLRSICK
                JMP SPELLSOFF
;
CLOCKE1         JSR SACKCHK ;TAG
                JMP UHRCHK
;
CLOCKE2         JSR DOGCHK   ;MONAT
                JMP LOHN
;
CLOCKE3         JSR PLRAGE ;JAHR
                JMP DOGCHK
;
;
PCLOCK          LDA CIA2+11
                LDX CIA2+8
                CMP PTIMEFLG
                BEQ PCLOCKX
                STA PTIMEFLG
                CMP #$12
                BNE PCLOCKX
                INC PTIME+4
PCLOCKX         RTS
;
;
MAPONSCR        LDA #255
                STA MAPMOVDIR
                JSR CLRNVRAM
                JSR GETPRPTR
                JSR MAPPRINT
                LDA #1
                STA MONSCRFLG
                LDX #0
                LDY #7
                JMP MAPSWITCH
;
;
ESTOP           LDA #0
                STA ENEMYFLG
                LDX #7
ESTOPA          LDA #255
                STA SMTYP,X
                STA SMFIXPERS,X
                STA SMJOBPTR,X
                JSR SETETIMER
                DEX
                BPL ESTOPA
                LDA V1
                AND #1
                STA V1
                RTS
;
;
LIGHTCHK        LDA STUNDE
                CMP #22
                BCS LIGHTCHKA
                CMP #4
                BCS LIGHTCHKB
LIGHTCHKA       LDA LIGHTFLG
                BNE LIGHTCHKX
                JSR LIGHT1
                LDA #1
                STA LIGHTFLG
                BNE LIGHTCHKC
;
LIGHTCHKB       LDA LIGHTFLG
                BEQ LIGHTCHKX
                JSR LIGHT1
                LDA #0
                STA LIGHTFLG
                JSR SUNSET
;
LIGHTCHKC       LDA ATTACKFLG
                BNE LIGHTCHKD
                LDA SHOPFLG
                BNE LIGHTCHKX
                LDA SCROLLFL
                BPL LIGHTCHKX
                JSR MAPONSCR
LIGHTCHKX       RTS
LIGHTCHKD       JMP MAPPRCOL
;
;
LIGHT1          LDX #0
LIGHT1A         LDA ZS1FARBDT,X
                ASL ZS1FARBDT,X
                ASL ZS1FARBDT,X
                ASL ZS1FARBDT,X
                ASL ZS1FARBDT,X
                LSR
                LSR
                LSR
                LSR
                ORA ZS1FARBDT,X
                STA ZS1FARBDT,X
                INX
                BNE LIGHT1A
                RTS
;
SUNSET          LDA CURSES
                AND #8
                BNE SUNSETX
                LDA MAXWIT
                STA MOMWIT
                LDA #WIT
                ORA BALKENFLG
                STA BALKENFLG
                JSR ARTEFSET
SUNSETX         RTS
;
;
ARTEFSET        LDX #7
ARTEFSETA       LDA ARTEFSTDT,X
                CMP ARTEFCTR,X
                BCC ARTEFSETB
                STA ARTEFCTR,X
ARTEFSETB       DEX
                BPL ARTEFSETA
                RTS
;
ARTEFSTDT       DAT 5,1,10,5,0,0,0,3
;
;
SETETIMER       LDA MAPFLG
                BEQ SETETIMA
                LDA #1
                STA SMBITCTR,X
                LDA SETJOBSPD
                STA SMSTPCTR,X
                RTS
SETETIMA        LDA RANDOM
                AND #3
                ADC #1
                STA SMBITCTR,X
                LDA RANDOM
                STA SMSTPCTR,X
                RTS
;
;
RAMPOS          AND #127
                STA B
                TYA
                AND #127
                STA A
                LDA #0
                STA ZPA+1
                LDY #6
                LDA B
                LSR
RAMPOSA         ASL
                ROL ZPA+1
                DEY
                BNE RAMPOSA
                STA ZPA
                LDA A
                LSR
                CLC
                ADC ZPA
                STA ZPA
                LDA ZPA+1
                ADC #MAPRAM>
                STA ZPA+1
                RTS
;
;
PLPOSIT         LDA MAPCX128
                CLC
                ADC ATTACKSPA
                CLC
                ADC PLPOSDATX,X
                STA PLRX128
                TAY
                LDA MAPCY128
                CLC
                ADC ATTACKZEI
                CLC
                ADC PLPOSDATY,X
                STA PLRY128
;
                JSR RAMPOS
                LDY #0
                LDA (ZPA),Y
                STA PLRRAM1
                LDA PLRX128
                CLC
                ADC PLPOSDATS,X
                TAY
                LDA PLRY128
                CLC
                ADC PLPOSDATZ,X
                JSR RAMPOS
                LDY #0
                LDA (ZPA),Y
                STA PLRRAM2
                RTS
;
PLPOSDATX       DAT 0,0,255,2,0
PLPOSDATY       DAT 255,2,0,0,0
PLPOSDATS       DAT 1,1,0,0,1
PLPOSDATZ       DAT 0,0,1,1,1
;
;
RESTLOAD        LDA LDDIR
                AND LDDIR+7
                BMI RESTLOADX
                JSR LDMAPEXE
                JMP RESTLOAD
RESTLOADX       RTS
;
;
LOADSTOP        LDA LDDIR
                AND LDDIR+7
                BMI LOADSTOPA
                LDA LDBYTECTR
                BEQ LOADSTOPA
                LDA EOMFLG
                BMI LOADSTOPA
                JSR UNTALK
LOADSTOPA       LDX #0
                STX LDBYTECTR
                DEX
                STX LDDIR
                STX LDDIR+7
                RTS
;
;
RIGHTPOS        LDA MAPCX128
                CLC
                ADC ATTACKSPA
                LSR
                PHP
                ASL
                TAY
                LDA MAPCY128
                CLC
                ADC ATTACKZEI
                LSR
                PHP
                ASL
                PLP
                BCS RIGHTPOSX
                PLP
                RTS
RIGHTPOSX       PLP
                SEC
                RTS
;
;
PLRSLEEP        DEC SLEEPCTR
                BPL PLRSLEEPX
                LDA SLEEPCTR
                CMP #255
                BNE PLRSLEEPA
                LDA #1
                JMP STATPRINT
PLRSLEEPA       CMP #250
                BNE PLRSLEEPX
                LDA #50
                JSR ASLEEP
PLRSLEEPX       RTS
;
;
PLRHUNGER       LDA HUNGERCTR
                BMI PLRHUNGA
                DEC HUNGERCTR
                BNE PLRHUNGX
                LDA #3
                JMP STATPRINT
PLRHUNGA        LDA #1
                BNE PLRSICKIN
PLRHUNGX        RTS
;
;
PLRSICK         LDA SICKPTR
                BEQ PLRSICKX
                LDX #2
                SEC
                JSR CALCABI
                LDA #3
PLRSICKIN       LDX #3
                SEC
                JSR CALCABI
PLRSICKX        RTS
;
;
PLRTSTR         LDA TEMPSTR
                BEQ PLRTSTRX
                DEC TEMPSTR
                BNE PLRTSTRX
                LDA OLDSTR
                STA MAXSTR
                LDA #STR
                ORA BALKENFLG
                STA BALKENFLG
PLRTSTRX        RTS
;
;
PLRAGE          INC AGE
                LDA AGE
                CMP #80
                BCC PLRAGEX
                LDA #1
                JMP GAMEEND
PLRAGEX         RTS
;
;
HITREST         LDA CURSES
                AND #8
                BNE HITRESTX
                LDA HUNGERCTR
                BMI HITRESTX
                LDA SICKPTR
                BNE HITRESTX
                DEC HITPTCTR
                BPL HITRESTX
                LDA #2
                STA HITPTCTR
                LDX #3
HITRESTA        TXA
                PHA
                LDA #1
                CLC
                JSR CALCABI
                PLA
                TAX
                DEX
                BPL HITRESTA
HITRESTX        RTS
;
;
SPELLSOFF       LDA #0
                STA SPELLCTR+8
                STA FEARFLG
                STA SPELLCTR+1
                STA SPELLCTR+3
                LDA #1
                STA SLOWSPEED
;
                LDA MOMARMOR
                CMP #4
                BCC SPELLOFFA
                CMP #8
                BCC SPELLOFFB
SPELLOFFA       LDA V2
                AND #247
                STA V2
;
SPELLOFFB       LDA MIRRORFLG
                BEQ SPELLOFFX
                LDA #0
                STA MIRRORFLG
                LDA V1
                AND #%11101111
                STA V1
                LDA #255
                STA SMTYP+4
SPELLOFFX       RTS
;
;
DOGCHK          LDA RANDOM
                CMP #240
                BCC DOGCHKX
                LDA WATCHDOG
                BEQ DOGCHKX
                DEC WATCHDOG
                LDA #0
                LDY #WATCHDOG-WAREN
                JSR EQUIPPR
DOGCHKX         RTS
;
;
SACKCHK         LDA RANDOM
                CMP #240
                BCC SACKCHKX
                LDA SACK
                BEQ SACKCHKX
                DEC SACK
                BNE SACKCHKB
                LDX #5
                LDA #0
SACKCHKA        STA FOOD,X
                DEX
                BPL SACKCHKA
SACKCHKB        LDA #1
                LDY #SACK-WAREN
                JSR EQUIPPR
SACKCHKX        RTS
;
;
UHRCHK          LDA RANDOM
                CMP #240
                BCC UHRCHKX
                LDA UHR
                BEQ UHRCHKX
                DEC UHR
                LDA #2
                LDY #UHR-WAREN
                JSR EQUIPPR
UHRCHKX         RTS
;
;
EQUIPPR         PHA
                LDA #1
                JSR NPRINT
                TYA
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GUPSTRING
                PLA
                LDX EQPCHKTXT
                LDY EQPCHKTXT+1
                JMP GUPSTRING
;
;
LOHN            LDA SLAVE
                BEQ LOHNX
                LDY #20
                JSR MULT8BIT
                PHA
                TAX
                TYA
                PHA
                JSR GOLDAB
                PLA
                TAY
                PLA
                TAX
                BCC LOHNA
;
                LDA #1
                JSR NPRINT
                CLC
                JSR BYTEASC
                LDA #11
                JSR NORMTEXT
                LDA #0
                JSR LOHNPR
LOHNX           RTS
;
LOHNA           DEC SLAVE
                LDX MOMWEAPON
                LDY MOMARMOR
                LDA #0
                CPX #16
                BCS LOHNB
                STA WAREN,X
LOHNB           CPY #8
                BCS LOHNC
                STA WAREN+16,Y
LOHNC           LDA #19
                STA MOMWEAPON
                LDA #8
                STA MOMARMOR
                JSR PLRONSCR
                LDA #1
;
LOHNPR          LDX LOHNTXT
                LDY LOHNTXT+1
                JMP GUPSTRING
;
;
POSTOBLCK       LDX #2
POSTOBLA        LDA PLRPOSX,X
                STA A,X
                AND #%00011111
                LSR
                STA A+1,X
                LDA PLRPOSX+1,X
                LDY #5
POSTOBLB        LSR
                ROR A,X
                DEY
                BNE POSTOBLB
                DEX
                DEX
                BPL POSTOBLA
                RTS
;
;
CURSELOAD       PHA
                STX FOUNDVAR
                LDA CURSELDDT,X
                STA NTRACK
                LDA CURSELDDT+1,X
                STA NSECTOR
                LDA #1
                LDX #ZSRAM2<
                LDY #ZSRAM2>
                JSR LOAD
                LDX FOUNDVAR
                LDA CURSELDDT+2,X
                STA NTRACK
                LDA CURSELDDT+3,X
                STA NSECTOR
                LDA CURSELDDT+4,X
                LDX #0
                LDY NEXTVRAM
                JSR LOAD
                LDX FOUNDVAR
                LDA CURSELDDT+5,X
                STA ZPA
                LDA NEXTVRAM
                STA ZPA+1
                LDA #$A0
                STA ZPB
                PLA
                STA ZPB+1
                LDX #3
                JMP PCOPY
;
CURSELDDT       DAT 34,9,34,10,3,0
                DAT 34,8,35,12,4,160
;
;
RANDOMIZE       LDA RNDMDAT
                PHA
                LDA RNDMDAT+1
                PHA
                STY RNDMDAT
                STX RNDMDAT+1
                LDA RANDOM
                AND RNDMDAT
                CMP RNDMDAT+1
                BCC RANDOMIZA
                LSR
RANDOMIZA       TAY
                PLA
                STA RNDMDAT+1
                PLA
                STA RNDMDAT
                TYA
                RTS
;
RNDMDAT         DAT 0,0
;
;
MAINTIMER       BCC WAITTIMER
                STA CIA1+4
                STA CIA1+5
                LDA #%00001001
                STA CIA1+14
                RTS
;
WAITTIMER       LDA CIA1+14
                LSR
                BCS WAITTIMER
                RTS
;
;
CTRTORAM        LDA #0
                STA ZPA+1
                STX ZPA
                TYA
                LDY #6
CTRTORAMA       ASL
                ROL ZPA+1
                DEY
                BNE CTRTORAMA
                CLC
                ADC ZPA
                STA ZPA
                LDA ZPA+1
                ADC #MAPRAM>
                STA ZPA+1
                RTS
;
;
DISKCHK         LDA #35
                LDY #16
                STA NTRACK
                STY NSECTOR
                JSR TALK
                LDY #0
DISKCHKB        JSR IECIN
                INY
                BNE DISKCHKB
                RTS
;
;
DISKWAIT        STA DISKWDAT
                JSR DSKWTEXE
                BCS DISKWAITA
                RTS
DISKWAITA       LDA #2
                JSR NORMTEXT
                LDA DISKWDAT
                JSR NORMTEXT
                LDA #1
                JSR NORMTEXT
DISKWAITB       JSR WAITSTICK
                BEQ DISKWAITC
                LDA DISKWDAT
                SEC
                RTS
DISKWAITC       JSR DSKWTEXE
                BCS DISKWAITA
                RTS
;
DSKWTEXE        JSR DISKCHK
                LDY DISKWDAT
                CMP DISKWDAT,Y
                BNE DSKWTEXEA
                TYA
                CLC
                RTS
DSKWTEXEA       TYA
                SEC
                RTS
;
DISKWDAT        DAT 0 0 0 '0123'
;
;
NORMTEXT        LDX NTEXTTXT
                LDY NTEXTTXT+1
                JMP GUPSTRING
;
STATPRINT       PHA
                LDX STATTXT
                LDY STATTXT+1
                JSR PRSTRING
                LDX STATTXT
                LDY STATTXT+1
                PLA
                JMP GUPSTRING
;
;
GOLDAB          STX A
                STA B
                LDA GOLD
                SEC
                SBC A
                STA A
                LDA GOLD+1
                SBC B
                BCC GOLDABX
                STA GOLD+1
                LDA A
                STA GOLD
GOLDABX         RTS
;
;
GOLDZU          CLC
                ADC GOLD
                STA GOLD
                TXA
                ADC GOLD+1
                STA GOLD+1
                BCC GOLDZUX
                LDA #255
                STA GOLD
                STA GOLD+1
GOLDZUX         RTS
;
;
PCLOCKSET       BCS PCLOCKRD
                LDA CIA2+14
                AND #127
                LDX COUNTRY
                BEQ CLOCKSETA
                ORA #128
CLOCKSETA       NOP   ;128ER fEHLER
;
                LDX #3
                LDA CIA2+15
                AND #127
                STA CIA2+15
CLOCKSETB       LDA PTIME,X
                STA CIA2+8,X
                DEX
                BPL CLOCKSETB
                RTS
;
PCLOCKRD        LDX #3
CLOCKRDA        LDA CIA2+8,X
                STA PTIME,X
                DEX
                BPL CLOCKRDA
                RTS
;
;
STATUEEXE       LDX CBUDDAT+2
                LDY CBUDDAT+3
                JSR CTRTORAM
                LDX #1
                LDA CBUDDAT+4
                BMI STATEXEA
                LDX #64
STATEXEA        AND #127
                STX A
                TAX
                LDY #0
STATEXEB        LDA CBUDDAT+5
                STA (ZPA),Y
                LDA ZPA
                CLC
                ADC A
                STA ZPA
                BCC STATEXEC
                INC ZPA+1
STATEXEC        DEX
                BPL STATEXEB
                RTS
;
;
DOORSET         BCS DOORSETB
                LDX #9
                LDA #0
DOORSETA        STA DOORSTAT,X
                DEX
                BPL DOORSETA
                JSR DRSTZPLD
DOORSETAA       JSR DRSTGTRAM
                BNE DOORSETAD
DOORSETAB       BIT C
                BVC DOORSETAC
                JSR DRSTGETDT
                LDA DOORSTAT,Y
                ORA ZWEIERPOT,X
                STA DOORSTAT,Y
DOORSETAC       INC A
DOORSETAD       JSR DRSTZPINC
                BNE DOORSETAA
                RTS
;
DOORSETB        JSR DRSTZPLD
DOORSETBA       JSR DRSTGTRAM
                BNE DOORSETBC
                LDA C
                AND #191
                STA C
                JSR DRSTGETDT
                LDA DOORSTAT,Y
                AND ZWEIERPOT,X
                BEQ DOORSETBB
                LDA C
                ORA #64
                STA C
DOORSETBB       INC A
                LDA C
                LDY #0
                STA (ZPA),Y
DOORSETBC       JSR DRSTZPINC
                BNE DOORSETBA
                RTS
;
DRSTGTRAM       LDY #0
                LDA (ZPA),Y
                STA C
                AND #63
                CMP #WDOOR
                BEQ DRSTGTRMX
                CMP #SDOOR
DRSTGTRMX       RTS
;
DRSTZPLD        LDA #MAPRAM<
                LDY #MAPRAM>
                STA ZPA
                STY ZPA+1
                LDA #16
                STA B
                LDA #0
                STA A
                RTS
;
DRSTGETDT       LDA A
                LSR
                LSR
                LSR
                TAY
                LDA A
                AND #7
                TAX
                RTS
;
DRSTZPINC       INC ZPA
                BNE DRSTZPICX
                INC ZPA+1
                DEC B
DRSTZPICX       RTS

