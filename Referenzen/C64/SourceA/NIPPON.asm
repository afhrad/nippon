;
;hauptprogramm
;
                JMP KALTSTART
                JMP ENEMY
                JMP SPRSHADE
                JMP MAPLOAD
                JMP CITYLOAD
                JMP SAVEGAME
                JMP ATTCKEND
                JMP ASLEEP
                JMP DISPLAY
                JMP LEAVESHIP
                JMP CALCABI
                JMP GAMEEND
                JMP COMPMOVE
                JMP KOLLISION
                JMP SPRONSCR
                JMP PLRHIT
                JMP PLSPRANI
                JMP PLRONSCR
;
;
KALTSTART       JSR MAINSET
                JSR IRQINIT
                JSR INIT
                JSR DISPLAY
;
WARMSTART       LDX #255
                TXS
                INX
                STX CIA2+14
                STX CIA2+15
                STX ATTACKFLG
                INX
                STX INITFLG
;
MAINMENU        LDA MANMENTXT
                LDY MANMENTXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDA #1
                JSR MAINMENPR
                LDA #%10000001
                STA NMENUFLG
                LDA #2
                JSR NMENU
                CMP #2
                BCC MAINMENUA
                LDA #0
                JSR NORMTEXT
                LDA #15
                JSR LTIMER
                JMP MAINMENU
;
MAINMENUA       STA PLANICTR
                CMP #1
                BNE MAINMENUB
                LDA #20
                JSR NORMTEXT
                LDA #1
                JSR NORMTEXT
                JSR WAITSTICK
                BNE MAINMENU
MAINMENUB       LDA #3
                JSR DISKWAIT
                BCS MAINMENU
                LDA PLANICTR
                CMP #1
                BNE OLDGAME
;
;
NEWGAME         LDA #0
                TAX
NEWGAMEA        STA CHDT,X
                INX
                BNE NEWGAMEA
                LDA #50
                JSR EINLEIT
                JSR ZSDEL
NEWGAMEIN       JSR NCHARLOAD
                JSR CHARSAVE
                JMP OLDGAMEA
;
OLDGAME         JSR CHARLOAD
                LDA MAPFLG
                BMI NEWGAME
                BEQ OLDGAMEA
                JSR ZSLOAD
                JSR ZSDEL
                JSR ZSDATCOPY
OLDGAMEA        JSR PLRONSCR
                LDA MAPFLG
                BNE OLDGAMEC
;
OLDGAMEB        JSR MAPLOAD
                BCS OLDGAMEB
                LDA #7
                JSR NORMTEXT
                LDA #3
                JSR MAINMENPR
                JSR PRSTRING
                JMP OLDGAMED
;
OLDGAMEC        LDX CITYNR
                JSR CITYLOAD
                BCS OLDGAMEC
                JSR SETSTATUE
                SEC
                JSR DOORSET
;
OLDGAMED        LDA V1
                ORA #1
                STA V1
;
                INC ENEMYFLG
                LDA #0
                STA INITFLG
                JSR NMIINIT
                CLC
                JSR PCLOCKSET
                JMP MAIN
;
MAINMENPR       LDX MANMENTXT
                LDY MANMENTXT+1
                JMP GETSTRING
;
;
MAIN            JSR PLAYER
                LDA PLKOLLFL
                BEQ MAIN
                LDA POSCMPCTR
                BNE MAIN
                LDA #10
                STA POSCMPCTR
                LDX #4
                JSR PLPOSIT
                SEC
                JSR PLPOSCMP
                JMP MAIN
;
PLAYER          JSR CLOCK
                JSR LIGHTCHK
                JSR SHIPCHK
                JSR PLRHITCHK
                LDA PLRHITCTR
                BEQ PLAYERE
                JMP KOLLISION
PLAYERE         LDA SOGFLG
                BMI PLAYERA
                JSR KOLLISION
                JSR COMPMOVE
                BCS PLAYERB
;
PLAYERA         JSR JOYSTICK
                BNE PLAYERB
                LDA SCROLLFL
                BPL PLAYERB
                LDA ATTACKFLG
                BEQ PLAYERC
;
                LDA #2
                STA PLRX128
                LDA #0
                STA PLRY128
PLAYERWT        DEC PLRY128
                BNE PLAYERWTA
                DEC PLRX128
                BEQ PLAYERC
PLAYERWTA       JSR JOYSTICK
                BEQ PLAYERWT
                JMP PLRHIT
;
PLAYERC         LDA SHAPE
                CMP #2
                BEQ PLAYERCH
                JSR SEARCHEXE
                BMI PLAYERCA
                BEQ PLAYERCB
                CMP #1
                BEQ PLAYERCC
                CMP #2
                BEQ PLAYERCD
                CMP #5
                BEQ PLAYERCE
                CMP #6
                BEQ PLAYERCF
                CMP #7
                BEQ PLAYERCG
PLAYERCA        JMP ICONMAIN
PLAYERCB        JMP CITYLOAD
PLAYERCC        JMP TELFIELD
PLAYERCD        JMP ICONMAIN
PLAYERCE        JMP MAGFIELD
PLAYERCF        JMP ENTERSHIP
PLAYERCG        JMP ENTERSTED
PLAYERCH        JMP LEAVESTED
;
PLAYERB         LDA #128
                SEC
                JSR MAINTIMER
                JSR STEEDDIR
                JSR MAPMOVE
                LDA ATTACKFLG
                BNE PLAYERD
                JSR LOADMAP
PLAYERD         CLC
                JSR MAINTIMER
PLAYERX         RTS
;
;
MAPMOVE         LDA SCROLLFL
                BPL MAPMOVE2
;
                DEX
                BPL MAPMOVEA
MAPMOVEX        RTS
;
MAPMOVEA        STX PLRDIR
                JSR PLSPRANI
                JSR PLPOSIT
;
                LDA MAPFLG
                BEQ MAPMOVEB
                JSR EXITCHK
                BMI MAPMOVEX
                JSR FIXPERS
;
MAPMOVEB        LDX PLRDIR
                LDA MAPMOVDAT,X
                STA SCROLLPTR
                CLC
                JSR PLPOSCMP
                BCS MAPMOVEX
;
MAPMOVEC        LDA CNTRLFLG
                BNE MAPMOVECA
                LDA SHAPE
                CMP #1
                BEQ MAPMOVECA
                LSR
                CLC
                ADC #7
                JSR SETVOICE1
MAPMOVECA       LDA #10
                STA POSCMPCTR
                LDA SHPDAM
                AND #127
                STA SHPDAM
                INC SHADECHR
                BNE MAPMOVED
                LDA #252
                STA SHADECHR
;
MAPMOVED        LDA #7
                STA SCROLLFL
                LDA SCROLLPTR
                JSR SETMAPCTR
                JSR GETPRPTR
                LDA SCROLLPTR
                CMP MAPMOVDIR
                BEQ MAPMOVE2
                STA MAPMOVDIR
;
                LDY ATTACKFLG
                BNE MAPMOVE2
                LDA MAPMOVDIR
                BPL MAPMOVE2
                JSR MAPPRINT
                LDA #7
                STA SCROLLFL
;
;
MAPMOVE2        JSR PLSPRANI
                LDA ATTACKFLG
                BEQ MAPMOVE2A
                JMP ATTCKMOVE
;
MAPMOVE2A       LDA SCROLLPTR
                BMI MAPMOVE3
;
                TAX
                JSR SCRPRINT
                DEC SCROLLFL
                BMI MAPMOVE2B
                LDA PLRDIR
                STA SPRSCRFLG
                DEC SCRBITZ,X
                RTS
MAPMOVE2B       LDY #7
                JSR MAPSWITCH
                RTS
;
;
MAPMOVE3        AND #1
                TAX
                LDA SCROLLFL
                CMP #7
                BEQ MAPMOVE3A
                LDA SCROLLPTR
                JSR SETMAPCTR
                JSR SCRPRINT
                DEC SCROLLFL
                LDA PLRDIR
                STA SPRSCRFLG
                INC SCRBITZ,X
                BNE MAPMOVE3B
;
MAPMOVE3A       LDY #0
                JSR MAPSWITCH
                LDA SCROLLPTR
                JSR SETMAPCTR
                JSR GETPRPTR
                JSR SCRPRINT
                DEC SCROLLFL
MAPMOVE3B       LDA SCROLLPTR
                AND #1
                JSR SETMAPCTR
                RTS
;
MAPMOVDAT       DAT 128,00,129,1
;             OB ,UN,LI ,RE
;
;
ATTCKMOVE       LDA PLRDIR
                ASL
                TAY
                LDA ATTMOVDTA,Y
                STA ATTMOVA+1
                LDA ATTMOVDTA+1,Y
                STA ATTMOVA+2
ATTMOVA         JSR ATTMOV1
                JSR SCRPRINT
                DEC SCROLLFL
                BPL ATTMOVX
                LDA #1
                STA MONSCRFLG
                LDY #7
                JSR MAPSWITCH
ATTMOVX         RTS
;
ATTMOVDTA       DAT ATTMOV1,ATTMOV2,ATTMOV3,ATTMOV4
;
;
ATTMOV1         DEC V1+4
                RTS
;
ATTMOV2         INC V1+4
                RTS
;
ATTMOV3         DEC V1+3
                LDA V1+3
                CMP #255
                BNE ATTMOV3X
                SEI
                LDA V1+1
                AND #254
                STA V1+1
                CLI
ATTMOV3X        RTS
;
ATTMOV4         INC V1+3
                BNE ATTMOV3X
                SEI
                LDA V1+1
                ORA #1
                STA V1+1
                CLI
                RTS
;
;
ATTCKEND        LDA #1
                STA CNTRLFLG
                LDA PLKOLLFL
                PHA
                LDA #0
                STA PLKOLLFL
                STA ATTACKFLG
                STA SMTYP
                LDA #255
                STA MAPMOVDIR
ATTCKENDA       LDX #1
                LDA ATTACKZEI
                CMP #6
                BEQ ATTCKENDB
                BCC ATTENDEXE
ATTCKENDC       INX
                JMP ATTENDEXE
;
ATTCKENDB       LDX #3
                LDA ATTACKSPA
                CMP #18
                BEQ ATTCKENDX
                BCC ATTENDEXE
                BCS ATTCKENDC
;
ATTCKENDX       LDA #0
                STA CNTRLFLG
                PLA
                STA PLKOLLFL
                RTS
;
ATTENDEXE       JSR PLAYERB
                LDA SCROLLFL
                BPL ATTENDEXE
                LDA PLRDIR
                EOR #1
                STA PLRDIR
                JSR SMAPCTRIN
                JMP ATTCKENDA
;
;
COMPMOVE        LDA CMPMOVFLG
                BNE COMPMOVEB
                LDA SCROLLFL
                BPL COMPMOVEB
                JSR JOYSTICK
                DEX
                BMI COMPMOVEA
                LDA RANDOM
                BMI COMPMOVEZ
;
COMPMOVEA       LDX SOGFLG
                INX
                DEC SOGCTR
                BNE COMPMOVEB
                LDA #255
                STA SOGFLG
                STA SOGCTR
COMPMOVEB       SEC
                RTS
;
COMPMOVEZ       LDA #255
                STA SOGFLG
                STA SOGCTR
                CLC
                RTS
;
;
PLRHIT          LDX #255
                STX SMFIXPERS+4
                INX
                STX MIRRORFLG
                LDA #%11101111
                AND V1
                STA V1
                LDA SHAPE
                BNE PLRHITB
                LDX MOMWEAPON
                DAT $2C
PLRHITB         LDX #17
                STX SMWEAPON
                LDA #25
                STA PLRHITCTR
                LDA MAPCX128
                CLC
                ADC ATTACKSPA
                LSR
                AND #63
                STA SMXPOS
                LDA MAPCY128
                CLC
                ADC ATTACKZEI
                LSR
                AND #63
                STA SMYPOS
                LDY PLRDIR
                LDX #0
                JSR WEAPONON
                PHP
                LDX SMWEAPON
                LDA SHOTSND,X
                JSR SETVOICE1
                PLP
PLRHITX         RTS
;
;
PLRHITCHK       BIT SMFIXPERS+4
                BMI PLRHITCHD
                BVS PLRHITCHD
                LDA #3
                STA AKTSPRITE
PLRHITCHA       LDX AKTSPRITE
                LDA SMTYP,X
                BMI PLRHITCHB
                LDA #4
                JSR SPRBITPOS
                TXA
                BNE PLRHITCHB
                TYA
                BEQ PLRHITCHC
PLRHITCHB       DEC AKTSPRITE
                BNE PLRHITCHA
                BEQ PLRHITCHD
;
PLRHITCHC       LDY AKTSPRITE
                LDA SMFIXPERS+4
                ORA #64
                STA SMFIXPERS+4
                LDX #0
                JSR GETHIT
                LDA SMCOL+4
                BMI PLRHITCHE
;
PLRHITCHD       LDA PLRHITCTR
                BEQ PLRHITCHX
                LDA #128
                SEC
                JSR MAINTIMER
                CLC
                JSR MAINTIMER
                DEC PLRHITCTR
                BNE PLRHITCHX
                LDA SMCOL+4
                BMI PLRHITCHX
PLRHITCHE       LDX #4
                JSR SPRITEOFF
PLRHITCHX       RTS
;
;
PLSPRANI        LDA CNTRLFLG
                BNE PLSPRANIX
                LDA FREECHR
                AND #63
                CMP #WASSER
                BNE PLSPRANIA
                LDA #SWIMSHP
                STA V1+27
                RTS
PLSPRANIA       LDA SCROLLFL
                BPL PLSPRANIB
                TXA
                ASL
                CLC
                ADC SHAPENR
                STA V1+27
                LDA #5
                STA PLANICTR
                RTS
;
PLSPRANIB       DEC PLANICTR
                BNE PLSPRANIX
                LDA #4
                STA PLANICTR
                LDA V1+27
                EOR #1
                STA V1+27
PLSPRANIX       RTS
;
;
ENEMY           JSR MOVENEMY
                LDA ENEMYFLG
                BEQ ENEMYX
                JSR MESETJOB
                LDA ATTACKFLG
                BNE ENEMYX
;
                DEC SETSPRPTR
                BNE ENEMYB
                LDA #3
                STA SETSPRPTR
ENEMYB          LDX SETSPRPTR
                STX MOMSPRITE
                LDA SMTYP,X
                BPL ENEMYX
                LDA CHARMFLG
                BNE ENEMYX
                JSR SETENEMY
ENEMYX          RTS
;
;
SETENEMY        DEC SMSTPCTR,X
                BNE SETENEMYX
                DEC SMBITCTR,X
                BNE SETENEMYX
                LDA SCROLLFL
                BPL SETENEMYC
;
                LDA FIXENEMY
                BPL SETENEMYA
;
                JSR GETETYP
SETENEMYJ       BCS SETENEMYC
;
;
SETENEMYA       AND #31
                STA MOMTYP
                TAY
                LDA EMART,Y
                STA MOMMART
                LDA ECOL,Y
                STA MOMCOL
                LDY LIGHTFLG
                BNE SETENEMYB
                AND #64
                BNE SETENEMYC
;
SETENEMYB       JSR SETEPOS
                BCC SETENEMYD
SETENEMYC       LDA #1
                STA SMSTPCTR,X
                STA SMBITCTR,X
SETENEMYX       RTS
;
SETENEMYD       LDA MAPFLG
                BNE SETENEMYF
                LDA MOMCOL    ;ANGRIFF
                AND #%00100000
                BNE SETENEMYE
                LDA RANDOM
                AND #3
                BNE SETENEMYF
SETENEMYE       LDA MOMTYP
                ORA #64
                STA MOMTYP
;
;
SETENEMYF       LDA MOMTYP
                STA SMTYP,X
                AND #31
                TAY
;
                LDA ECOL,Y
                STA SMCOL,X
                LDA ESPD,Y
                STA SMSPD,X
                AND #7
                STA SMSPDCTR,X
                LDA MOMMART
                STA SMART,X
                LDA EWEAPON,Y
                STA SMWEAPON,X
                LDA EDAM,Y
                STA SMDAM,X
                LDA EAC,Y
                STA SMAC,X
                LDA EHIT,Y
                STA SMHIT,X
                LDA EHPTS,Y
                STA SMHPTS,X
                LDA MOMJOB
                STA SMJOBPTR,X
;
                LDA ZWEIERPOT,X
                PHA
                ORA V1
                STA V1
                PLA
                ORA V1+2
                STA V1+2
                LDA #4
                STA SMSTPCTR,X
                RTS
;
;
SETEPOS         JSR SPRORIGIN
                LDA RANDOM
                AND #3
                STA MOMJOB
                ASL
                TAY
                LDA SEPOSDAT,Y
                STA SETEPOSA+1
                LDA SEPOSDAT+1,Y
                STA SETEPOSA+2
SETEPOSA        JSR SETEPOS1
                JSR SEPOSCHK
                BCS SETEPOSX
                LDA MOMYPOS
                LDY MOMXPOS
                JSR SPRMAPPOS
                LDA (IZPA),Y
                JSR SECHRCHK
                BNE SETEPOSX
;
SETEPOSIN       LDA MOMXPOS
                STA SMXPOS,X
                LDA MOMYPOS
                STA SMYPOS,X
                TXA
                ASL
                TAX
                LDY SPRZEILE
                LDA MAPCY128
                LSR
                LDA #0
                BCC SETEPOSB
                SBC #8
SETEPOSB        ADC SEPOSDTY,Y
                STA V1+4,X
                LDY SPRSPALTE
                LDA MAPCX128
                LSR
                LDA #0
                BCC SETEPOSC
                SBC #8
SETEPOSC        ADC SEPOSDTXL,Y
                STA V1+3,X
                LDX MOMSPRITE
                LDA SEPOSDTXH,Y
                BEQ SETEPOSD
                LDA ZWEIERPOT,X
                ORA V1+1
                STA V1+1
                CLC
                RTS
;
SETEPOSD        LDA ZWEIERPOT,X
                EOR #255
                AND V1+1
                STA V1+1
                CLC
                RTS
;
SETEPOSX        LDX MOMSPRITE
                SEC
                RTS
;
;
SETEPOS1        LDA #10
                DAT $2C
;
SETEPOS2        LDA #0
                STA SPRZEILE
                ASL
                CLC
                ADC MOMYPOS
                LSR
                STA MOMYPOS
                TXA
                PHA
                LDX #21
                LDY #31
                JSR RANDOMIZE
                STA SPRSPALTE
                ASL
                CLC
                ADC MOMXPOS
                LSR
                STA MOMXPOS
                PLA
                TAX
                RTS
;
SETEPOS3        LDA #21
                DAT $2C
;
SETEPOS4        LDA #0
                STA SPRSPALTE
                ASL
                CLC
                ADC MOMXPOS
                LSR
                STA MOMXPOS
                TXA
                PHA
                LDX #10
                LDY #15
                JSR RANDOMIZE
                STA SPRZEILE
                ASL
                CLC
                ADC MOMYPOS
                LSR
                STA MOMYPOS
                PLA
                TAX
                RTS
;
;
SEPOSDAT        DAT SETEPOS1,SETEPOS2,SETEPOS3,SETEPOS4
SEPOSDTY        DAT 19,35,51,67,83,99,115,131,147,163,179
SEPOSDTXL       DAT 12,28,44,60,76,92,108,124,140,156,172,188,204,220,236,252
                DAT 268<,284<,300<,316<,332<,348<
SEPOSDTXH       DAT @16:0 @6:1
;
;
GETETYP         LDA MAPFLG
                BEQ SETMENEMY
;
SETCENEMY       LDA FIXENEMY
                AND #%01100000
                BNE SETCENA
                LDA RANDOM
                ORA #8
                CLC
                RTS
SETCENA         CMP #32
                BNE SETCENB
                LDA RANDOM
                AND #$F7
                CLC
                RTS
SETCENB         CMP #64
                BNE SETCENC
                LDA RANDOM
                CLC
                RTS
SETCENC         SEC
                RTS
;
;
SETMENEMY       LDA RANDOM
                AND #31
                PHA
                AND #15
                TAY
                LDA EXPCTR+1
                LSR
                LSR
                STA MOMTYP
                CLC
                LDA SETMENDAT,Y
                BEQ SETMENEMX
                SEC
                SBC MOMTYP
                CMP RANDOM
SETMENEMX       PLA
                STA MOMTYP
                RTS
;
SETMENDAT       DAT 0,0,200,160,100,100,220,230,240,245,245,250,128,100,0,0
;
;
SECHRCHK        STA IC
                AND #63
                CMP #62
                BCC SECHRCHKA
SECHRCHKE       LDA #1
                RTS
;
SECHRCHKA       LDY MAPFLG
                BNE SECHRCHKB
                CPX #4
                BCS SECHRCHKW ;WAFFE
                BIT MOMCOL    ;FLIEGEN
                BPL SECHRCHKB
                LDA #0
                RTS
SECHRCHKB       LDA IC
                BIT MOMMART
                BVS SECHRCHKC
                DEY
                BPL SECHRCHKD
                AND #63
                CMP #18
                BCC SECHRCHKD
                CMP #26
                BCC SECHRCHKE
;
SECHRCHKD       LDA IC
                AND #64
                RTS
;
SECHRCHKC       AND #63   ;AUF ZEICHEN
                STA IC
                LDA MOMMART
                AND #63
                CMP IC
                RTS
;
SECHRCHKW       LDA IC
                AND #64
                BEQ SECHRCHKT
                LDA IC
                AND #63
                CMP #1
                BEQ SECHRCHKV
                CMP #5
                BEQ SECHRCHKV
SECHRCHKU       LDA #0
                RTS
SECHRCHKV       LDA MOMCOL
                AND #32
                BNE SECHRCHKU
                LDA #1
SECHRCHKT       RTS
;
;
SEPOSCHK        LDA MAPFLG
                BNE SEPOSCHKA
                LDY #3
                LDA MOMXPOS
                AND #63
                STA MOMXPOS
                LDA MOMYPOS
                AND #63
                STA MOMYPOS
                CPX #4
                BCC SEPOSCHKB
SEPOSCHKZ       CLC
                RTS
;
SEPOSCHKA       LDY #7
                LDA MOMXPOS
                CMP #64
                BCS SEPOSCHKX
                LDA MOMYPOS
                CMP #64
                BCC SEPOSCHKB
SEPOSCHKX       SEC
                RTS
;
SEPOSCHKB       STX ID
SEPOSCHKC       CPY ID
                BEQ SEPOSCHKD
                LDA SMTYP,Y
                BMI SEPOSCHKD
                LDA SMXPOS,Y
                CMP MOMXPOS
                BNE SEPOSCHKD
                LDA SMYPOS,Y
                CMP MOMYPOS
                BEQ SEPOSCHKX
SEPOSCHKD       DEY
                BNE SEPOSCHKC
                CLC
                RTS
;
;
SPRORIGIN       LDA MAPCY128
                AND #254
                SEC
                SBC #4
                STA MOMYPOS
                LDA MAPCX128
                AND #254
                SEC
                SBC #2
                STA MOMXPOS
                RTS
;
;---
;
MOVENEMY        DEC SLOWCTR
                BNE MOVENEMYX
                LDA SLOWSPEED
                STA SLOWCTR
                LDA #7
                STA IA
MOVENEMYA       LDX IA
                LDA SMTYP,X
                BMI MOVENEMYB
                AND #%00100000
                BNE MOVENEMYB
                LDA SMJOBPTR,X
                BPL MOVENEMYB
                DEC SMSPDCTR,X
                BNE MOVENEMYB
                JSR MOVENEMYC
MOVENEMYB       DEC IA
                BNE MOVENEMYA
MOVENEMYX       RTS
;
MOVENEMYC       LDA SMSPD,X
                AND #7
                STA SMSPDCTR,X
                LDA SMJOBPTR,X
                AND #7
                ASL
                TAY
                LDA MEJOBDAT,Y
                STA MOVENEMYE+1
                LDA MEJOBDAT+1,Y
                STA MOVENEMYE+2
MOVENEMYE       JMP MEJOB0
;
MEJOBDAT        DAT MEJOB0,MEJOB1,MEJOB2,MEJOB3,MEJOB4,MEJOB5,MEJOB6
;
MEJOB0          LDY #0
                DAT $2C
;
MEJOB1          LDY #1
                DAT $2C
;
MEJOB2          LDY #2
                DAT $2C
;
MEJOB3          LDY #3
                LDA #2
                JSR SPRMOVE
                BCC MEJOB3A
SPRITEOFF       LDA #255
                STA SMTYP,X
                STA SMFIXPERS,X
                JSR SETETIMER
                LDA ZWEIERPOT,X
                EOR #255
                AND V1
                STA V1
                RTS
;
MEJOB3A         DEC SMBITCTR,X
                BMI MEJOB4B
                LDA SMBITCTR,X
                LSR
                BCS MEJOB3X
                LDA V1+27,X
                EOR #1
                STA V1+27,X
MEJOB3X         RTS
;
;
MEJOB4          DEC SMBITCTR,X
                BNE MEJOB4X
                LDA INFRAFLG
                BNE MEJOB4A
                LDA SMCOL,X
                STA MOMCOL
                STA V1+19,X
MEJOB4A         DEC SMSTPCTR,X
MEJOB4B         BMI STOPJOB
                LDA #20
                STA SMBITCTR,X
                LDA V1+27,X
                PHA
                AND #%00000110
                LSR
                TAY
                PLA
                AND #%11111000
                ORA MEJOB4DAT,Y
                STA V1+27,X
MEJOB4X         RTS
;
MEJOB4DAT       DAT 6,4,0,2
;
;
MEJOB5          DEC SMBITCTR,X
                BMI MEJOB5X
                BEQ MEJOB5A
                LDA SMFIXPERS+4,X
                BMI MEJOB5B
                LDA SMCOL+4,X
                BMI MEJOB5B
                LDA ZWEIERPOT+4,X
                EOR #255
                AND V1
                STA V1
                LDA #255
                STA SMFIXPERS+4,X
                LDA SMSPD,X
                LSR
                LSR
                LSR
                LSR
                STA SMBITCTR,X
MEJOB5B         LDA SMBITCTR,X
                AND #15
                STA SMBITCTR,X
MEJOB5X         RTS
MEJOB5A         LDA #0
                STA SMSTPCTR,X
                LDA SMCOL+4,X
                BMI STOPJOB
                TXA
                PHA
                CLC
                ADC #4
                TAX
                JSR SPRITEOFF
                PLA
                TAX
;
;
;
STOPJOB         LDA SMJOBPTR,X
                AND #127
                STA SMJOBPTR,X
MEJOB6          RTS
;
;---
;
MESETJOB        LDA #7
                STA MOMSPRITE
MESETJOBA       LDX MOMSPRITE
                LDA SMTYP,X
                BMI MESETJOBB
                LDA SMJOBPTR,X
                BMI MESETJOBB
                JSR MESJEXE
MESETJOBB       DEC MOMSPRITE
                BNE MESETJOBA
                RTS
;
;
MESJEXE         LDA SMART,X
                STA MOMMART
                LDA SMXPOS,X
                STA MOMXPOS
                LDA SMYPOS,X
                STA MOMYPOS
                LDA SMTYP,X
                STA MOMTYP
                LDA INFRAFLG
                BNE MESJEXEA
                LDA SMCOL,X
                STA MOMCOL
                STA V1+19,X
;
MESJEXEA        LDA #4
                STA JOBDIRCTR
;
                LDA SMJOBPTR,X
                PHA
                AND #7
                STA MOMJOB
                PLA
                AND #64   ;WAFFENJOB
                BNE MESETJOBD
;
                DEC SMSTPCTR,X
                BPL MESJOBA
;
                BIT MOMTYP
                BVC MESETJOBI
                LDA RANDOM
                AND #3
                JMP MESETJOBJ
MESETJOBI       LDX #JOBANZ
                LDY #7
                JSR RANDOMIZE
MESETJOBJ       STA MOMJOB
                LDX MOMSPRITE
                LDA RANDOM
                AND #15
                ADC #1
                STA SMSTPCTR,X
;
MESJOBA         LDA MOMMART
                BMI MESJOBB
                LDA #4
                STA MOMJOB
MESJOBB         LDA MOMJOB
                CMP #4
                BCS MESETJOBF
;
MESETJOBC       BIT MOMTYP
                BVC MESETJOBD
                BIT HIDEFLG
                BMI MESETJOBD
                LDA JOBDIRCTR
                CMP #3
                BCC MESETJOBD
                JSR SETATTACK
                BCC MESETJOBD
                STA SMBITCTR,X
                LDA #5+128
                STA SMJOBPTR,X
                RTS
;
MESETJOBD       JSR MENEWPOS
                JSR SEPOSCHK
                BCS MESETJOBE
                LDA MOMYPOS
                LDY MOMXPOS
                JSR SPRMAPPOS
                LDA (IZPA),Y
                JSR SECHRCHK
                BEQ MESETJOBG
                LDA MAPFLG
                BNE MESETJOBE
                CPX #4
                BCC MESETJOBE
                JMP SPRITEOFF
;
MESETJOBE       LDA SMXPOS,X
                STA MOMXPOS
                LDA SMYPOS,X
                STA MOMYPOS
                INC MOMJOB
                LDA MOMJOB
                AND #3
                STA MOMJOB
                DEC JOBDIRCTR
                BNE MESETJOBC
;
                LDA #4
                STA MOMJOB
MESETJOBF       LDA #4
                STA SMSTPCTR,X
;
MESETJOBG       LDA MAPFLG
                BNE MESETJOBK
                CPX #4
                BCS MESETJOBH
MESETJOBK       LDA MOMJOB
                AND #3
                ASL
                STA IA
                LDA MOMTYP
                AND #15
                ASL
                ASL
                ASL
                CLC
                ADC #64
                ADC IA
                STA V1+27,X
MESETJOBH       LDA #7
                STA SMBITCTR,X
                LDA MOMXPOS
                STA SMXPOS,X
                LDA MOMYPOS
                STA SMYPOS,X
                LDA MOMJOB
                ORA #128
                STA SMJOBPTR,X
                RTS
;
;--- IN ZPA
;
MENEWPOS        LDA MOMJOB
                AND #7
                TAY
                LDA MOMXPOS
                CLC
                ADC MENPDATA,Y
                STA MOMXPOS
                LDA MOMYPOS
                CLC
                ADC MENPDATB,Y
                STA MOMYPOS
                RTS
;
MENPDATA        DAT 0,0,255,1
MENPDATB        DAT 255,1,0,0
;
;---
;
SETATTACK       LDA JOBDIRCTR
                CMP #4
                BCC SETATTB
                LDA FEARFLG
                BNE SETATTA
;
                LDA MIRRORFLG
                JSR SPRBITPOS
                STX ISATTPOSX
                STY ISATTPOSY
                LDX MOMSPRITE
                LDA SMFIXPERS+4,X
                BPL SETATTA
;
                JSR ATTACKCHK
                BCC SETATTA
                RTS
SETATTA         LDA RANDOM
                AND #1
                STA SETATTFLG
;
SETATTB         LDA SETATTFLG
                EOR #1
                STA SETATTFLG
;
                TAY   ;ANNAEHERN
                LDA ISATTPOSY,Y
                BNE SETATTC
                CLC
                RTS
;
SETATTC         BMI SETATTD
                LDA #1
                DAT $2C
SETATTD         LDA #0
                STA MOMJOB
                TYA
                ASL
                ORA MOMJOB
                EOR FEARFLG
                STA MOMJOB
SETATTX         CLC
                RTS
;
;---
;
ATTACKCHK       LDA #1
                STA SHOTJOB
                LDA ISATTPOSY
                BNE ATTCKCHKA
                LDA ISATTPOSX
                CMP #255
                BEQ SETHIT
                CMP #1
                BEQ SETHIT
                JMP SETSHOT
;
ATTCKCHKA       DEC SHOTJOB
                LDA ISATTPOSX
                BNE ATTCKCHKX
                LDA ISATTPOSY
                CMP #255
                BEQ SETHIT
                CMP #1
                BEQ SETHIT
                JMP SETSHOT
ATTCKCHKX       CLC
                RTS
;
;---
;
SETHIT          JSR TURNENEMY
                JSR WEAPONON
                BCC ATTCKCHKX
                LDA SMSPD,X
                LSR
                LSR
                LSR
                LSR
                ORA #128
SETHITX         PHA
                LDA SMWEAPON,X
                AND #31
                TAY
                LDA SHOTSND,Y
                JSR SETVOICE2
                PLA
                SEC
                RTS
;
;---
;
SETSHOT         LDA RANDOM
                BMI ATTCKCHKX
SETSHOTA        LDA SMWEAPON,X
                AND #31
                CMP #8
                BEQ SETSHOTB
                TAY
                LDA SHOTCOL,Y
                BPL ATTCKCHKX
;
SETSHOTB        JSR TURNENEMY
                JSR WEAPONON
                LDA SMSPD,X
                LSR
                LSR
                LSR
                LSR
                JMP SETHITX
;
;---
;
TURNENEMY       LDY SHOTJOB
                ASL SHOTJOB
                LDA ISATTPOSY,Y
                BMI TURNENA
                INC SHOTJOB
TURNENA         LDA SHOTJOB
                STA MOMJOB
                ASL
                STA IA
                LDA V1+27,X
                AND #%11111000
                ADC IA
                STA V1+27,X
                LDY SHOTJOB
                RTS
;
;---
;
WEAPONON        LDA SHOTJOB
                PHA
                LDA IA
                PHA
                LDA IB
                PHA
                STY SHOTJOB
                TYA
                ASL
                TAY
                LDA WPONDAT,Y
                STA WEAPONONA+1
                LDA WPONDAT+1,Y
                STA WEAPONONA+2
                TXA
                ASL
                TAY
WEAPONONA       JSR WEAPONON0
;
                LDA SMWEAPON,X
                AND #31
                TAY
                STA IA       ;WAFFENTYP
                LDA SHOTCOL,Y
                STA SMCOL+4,X
                STA V1+19+4,X
                STA IB
;
                LDA #0
                BIT IB
                BVC WEAPONONC
                LDA SHOTJOB
                CPY #8    ;SPEER
                BNE WEAPONONE
                AND #2
                JMP WEAPONONC
WEAPONONE       BIT IB
                BPL WEAPONONC
                ASL
WEAPONONC       CLC
                ADC SHOTSHAPE,Y
                STA V1+27+4,X
                LDA #255
                STA SMART+4,X
                LDA #1
                STA SMSPD+4,X
                STA SMSPDCTR+4,X
                LDA #127
                STA SMSTPCTR+4,X
                LDA ZWEIERPOT+4,X
                ORA V1
                STA V1
                TYA
                STA SMFIXPERS+4,X
                STA SMTYP+4,X
                CMP #8        ;SPEER
                BEQ WEAPONOND
                BIT IB
                BMI WEAPONOND
                LDA #6
                STA SHOTJOB
WEAPONOND       LDA SHOTJOB
                ORA #64
                STA SMJOBPTR+4,X
                PLA
                STA IB
                PLA
                STA IA
                PLA
                STA SHOTJOB
                SEC
                RTS
;
;
WPONDAT         DAT WEAPONON0,WEAPONON1,WEAPONON2,WEAPONON3
;
WEAPONON0       LDA V1+3,Y
                STA V1+11,Y
                LDA V1+4,Y
                SEC
                SBC #16
                STA V1+12,Y
                LDA SMXPOS,X
                STA SMXPOS+4,X
                LDA SMYPOS,X
                SEC
                SBC #1
                AND #63
                STA SMYPOS+4,X
                JMP WEAPONON5
;
;
WEAPONON1       LDA V1+3,Y
                STA V1+11,Y
                LDA V1+4,Y
                CLC
                ADC #16
                STA V1+12,Y
                LDA SMXPOS,X
                STA SMXPOS+4,X
                LDA SMYPOS,X
                CLC
                ADC #1
                AND #63
                STA SMYPOS+4,X
                JMP WEAPONON5
;
;
WEAPONON2       LDA V1+4,Y
                STA V1+12,Y
                JSR WEAPONON5
;
                LDA V1+3,Y
                SEC
                SBC #16
                STA V1+11,Y
                BCS WEAPNON2B
                LDA IA
                BNE WEAPNON2A
                LDA #0
                STA V1+11,Y
                BEQ WEAPNON2B
WEAPNON2A       LDA ZWEIERPOT+4,X
                EOR #255
                AND V1+1
                STA V1+1
;
WEAPNON2B       LDA SMYPOS,X
                STA SMYPOS+4,X
                LDA SMXPOS,X
                SEC
                SBC #1
                AND #63
                STA SMXPOS+4,X
                RTS
;
;
WEAPONON3       LDA V1+4,Y
                STA V1+12,Y
                JSR WEAPONON5
;
                LDA V1+3,Y
                CLC
                ADC #16
                STA V1+11,Y
                BCC WEAPNON3B
                LDA IA
                BEQ WEAPNON3A
                LDA #255
                STA V1+11,Y
                BNE WEAPNON3B
WEAPNON3A       LDA ZWEIERPOT+4,X
                ORA V1+1
                STA V1+1
;
WEAPNON3B       LDA SMYPOS,X
                STA SMYPOS+4,X
                LDA SMXPOS,X
                CLC
                ADC #1
                AND #63
                STA SMXPOS+4,X
                RTS
;
;
WEAPONON5       LDA ZWEIERPOT+4,X
                EOR #255
                AND V1+1
                STA V1+1
                LDA ZWEIERPOT,X
                AND V1+1
                ASL
                ASL
                ASL
                ASL
                STA IA
                ORA V1+1
                STA V1+1
                RTS
;
;---
;
SPRSHADE        LDA INFRAFLG
                BEQ SPRSHADEE
                LDA #0
                STA V1+2
                RTS
SPRSHADEE       LDA #7
                STA IA
SPRSHADEC       INC SPRSHDCTR
                LDX SPRSHDCTR
                CPX #8
                BCC SPRSHADEB
                LDX #1
                STX SPRSHDCTR
SPRSHADEB       LDA SMTYP,X
                BPL SPRSHADED
                DEC IA
                BNE SPRSHADEC
SPRSHADEX       RTS
;
SPRSHADED       LDA SMCOL,X
                AND #16
                BNE SPRSHADE1
                JSR SPRSCRPOS
                LDA IB
                CMP #166
                BCS SPRSHADEX
                LDA ZWEIERPOT,X
                AND V1+1
                BEQ SPRSHADEA
                LDA IA
                CMP #87
                BCS SPRSHADEX
SPRSHADEA       LDY #0
                LDA #251
                CMP (IZPA),Y
                BCC SPRSHADE1
                INY
                CMP (IZPA),Y
                BCC SPRSHADE1
                LDY #40
                CMP (IZPA),Y
                BCC SPRSHADE1
                INY
                CMP (IZPA),Y
                BCC SPRSHADE1
                LDA ZWEIERPOT,X
                EOR #255
                AND V1+2
                STA V1+2
                RTS
;
SPRSHADE1       LDA ZWEIERPOT,X
                ORA V1+2
                STA V1+2
                RTS
;
;---
;
SPRSCRPOS       LDA V1+1
                STA IC
                LDA #0
                STA IZPA+1
                TXA
                ASL
                TAY
                LDA SCRBITS
                EOR #7
                CLC
                ADC V1+3,Y
                STA IA
                BCC SSCRPOSB
                LDA IC
                ORA ZWEIERPOT,X
                STA IC
SSCRPOSB        LDA SCRBITZ
                EOR #7
                CLC
                ADC V1+4,Y
                STA IB
                SEC
                SBC #50
                BCS SSCRPOSA
                LDA #0
SSCRPOSA        AND #%11111000
                STA IZPA
                ASL
                ROL IZPA+1
                ASL
                ROL IZPA+1
                CLC
                ADC IZPA
                STA IZPA
                LDA IZPA+1
                ADC MOMVRAM
                STA IZPA+1
;
                LDA IC
                AND ZWEIERPOT,X
                BNE SSCRPOSC
                SEC
                LDA IA
                SBC #27
                BCC SSCRPOSX
                LSR
                LSR
                LSR
                JMP SSCRPOSD
SSCRPOSC        LDA IA
                CLC
                ADC #4
                LSR
                LSR
                LSR
                CLC
                ADC #28
SSCRPOSD        CLC
                ADC IZPA
                STA IZPA
                BCC SSCRPOSX
                INC IZPA+1
SSCRPOSX        RTS
;
;---
;
SPRMAPPOS       STY IZPA
                LDY #0
                STY IZPA+1
                LDY #6
SMAPPOSA        ASL
                ROL IZPA+1
                DEY
                BNE SMAPPOSA
                CLC
                ADC IZPA
                STA IZPA
                LDA IZPA+1
                ADC #MAPRAM>
                STA IZPA+1
SMAPPOSX        RTS
;
;---
;
FIXPERS         LDA ENEMYFLG
                BEQ FIXPERSX
                LDA CHARMFLG
                BNE FIXPERSX
                LDA #0
                STA FIXPERS0+1
                STA ENEMYFLG
                JSR FIXPERSIN
                INC ENEMYFLG
FIXPERSX        RTS
;
FIXPERSIN       LDA #4
                STA MOMJOB
                STA MOMSPRITE
                JSR SPRORIGIN
                LDA PLRDIR
                ASL
                TAY
                LDA FIXPERDAT,Y
                STA FIXPERJMP+1
                LDA FIXPERDAT+1,Y
                STA FIXPERJMP+2
FIXPERJMP       JMP $FFFF
;
FIXPERDAT       DAT FIXPERS0,FIXPERS1,FIXPERS2,FIXPERS3
;
;
FIXPERS0        LDA #0
                DAT $2C
;
FIXPERS1        LDA #10
                STA SPRZEILE
                ASL
                CLC
                ADC MOMYPOS
                BMI FIXPERS1X
                STA MOMYPOS
                LDA MOMXPOS
                CLC
                ADC #44
                STA F
                LDA #255
                STA SPRSPALTE
;
                LDY #15
FIXPERS1A       LDA FIXPYPOS,Y
                BMI FIXPERS1C
                CMP MOMYPOS
                BNE FIXPERS1C
                LDA FIXPXPOS,Y
                BIT MOMXPOS
                BMI FIXPERS1B
                CMP MOMXPOS
                BCC FIXPERS1C
                BIT F
                BMI FIXPERS1D
FIXPERS1B       CMP F
                BCS FIXPERS1C
FIXPERS1D       TYA
                PHA
                JSR FIXPERS4
                PLA
                TAY
FIXPERS1C       DEY
                BPL FIXPERS1A
FIXPERS1X       RTS
;
;
FIXPERS2        LDA #0
                DAT $2C
;
FIXPERS3        LDA #21
                STA SPRSPALTE
                ASL
                CLC
                ADC MOMXPOS
                BMI FIXPERS3X
                STA MOMXPOS
                LDA MOMYPOS
                CLC
                ADC #22
                STA F
                LDA #255
                STA SPRZEILE
;
                LDY #15
FIXPERS3A       LDA FIXPXPOS,Y
                BMI FIXPERS3C
                CMP MOMXPOS
                BNE FIXPERS3C
                LDA FIXPYPOS,Y
                BIT MOMYPOS
                BMI FIXPERS3B
                CMP MOMYPOS
                BCC FIXPERS3C
                BIT F
                BMI FIXPERS3D
FIXPERS3B       CMP F
                BCS FIXPERS3C
FIXPERS3D       TYA
                PHA
                JSR FIXPERS4
                PLA
                TAY
FIXPERS3C       DEY
                BPL FIXPERS3A
FIXPERS3X       RTS
;
;
;
FIXPERS4        LDX #4
                TYA
FIXPERS4A       CMP SMFIXPERS,X
                BEQ FIXPERS4X
                INX
                CPX #8
                BCC FIXPERS4A
;
FIXPERS4B       LDX MOMSPRITE
                CPX #8
                BCS FIXPERS4X
                LDA SMTYP,X
                BMI FIXPERS4C
                INC MOMSPRITE
                BNE FIXPERS4B
;
FIXPERS4C       LDA MOMXPOS
                PHA
                LDA MOMYPOS
                PHA
                LDA SPRSPALTE
                PHA
                LDA SPRZEILE
                PHA
                TYA
                STA SMFIXPERS,X
                LDA FIXPMART,Y
                STA MOMMART
;
                LDA SPRSPALTE
                BPL FIXPERS4D
                LDA FIXPXPOS,Y
                SEC
                SBC MOMXPOS
                LSR
                STA SPRSPALTE
FIXPERS4D       LDA FIXPXPOS,Y
                LSR
                STA MOMXPOS
;
                LDA SPRZEILE
                BPL FIXPERS4E
                LDA FIXPYPOS,Y
                SEC
                SBC MOMYPOS
                LSR
                STA SPRZEILE
FIXPERS4E       LDA FIXPYPOS,Y
                LSR
                STA MOMYPOS
;
                LDA FIXPTYP,Y
                AND #31
                STA MOMTYP
                JSR SETEPOSIN
                JSR SETENEMYF
                LDA #0
                STA SMSTPCTR,X
                PLA
                STA SPRZEILE
                PLA
                STA SPRSPALTE
                PLA
                STA MOMYPOS
                PLA
                STA MOMXPOS
FIXPERS4X       RTS
;
;---
;
DISPLAY         JSR ICONCHK
                JSR LEVELCHK
                JSR SETHTP
                JSR ABALKEN
                RTS
;
;---
;
LEVELCHK        LDA EXPCTR+1
                LSR
                LSR
                CMP #10
                BCC LEVELCHKB
                LDA #9
LEVELCHKB       STA LEVEL
                RTS
;
;---
;
SETHTP          LDA MOMHLH
                LSR
                STA A
                LDA MOMSTR
                LSR
                CLC
                ADC A
                STA MAXHTP
                CMP MOMHTP
                BCS SETHTPX
                STA MOMHTP
                LDA #HTP
                ORA BALKENFLG
                STA BALKENFLG
SETHTPX         RTS
;
;---
;
ASLEEP          LDA WATCHDOG
                BEQ ASLEEPF
                LDA #4
                DAT $2C
ASLEEPF         LDA #40
                PHA
                LDA #245
                STA SLEEPCTR
                LDA #0
                JSR ASLEEPPR
                PLA
                PHA
                CMP #40
                BEQ ASLEEPG
                LDA #2
                JSR ASLEEPPR
ASLEEPG         LDA SHAPE
                CMP #1
                BEQ ASLEEPC
                CMP #2
                BNE ASLEEPD
                LDA #0
                STA SHADEFL
                SEC
                JSR LSTEEDIN
ASLEEPD         LDA #SLEEPSHP1
                DAT $2C
ASLEEPC         LDA #SLEEPSHP2
                STA V1+27
                LDA #6
                STA NMENUANZ
;
ASLEEPE         PLA
                STA FOUNDVAR
                PHA
ASLEEPA         LDA #1
                JSR LTIMER
                JSR JOYSTICK
                DEC FOUNDVAR
                BNE ASLEEPA
                INC STUNDE
                LDY #1
                LDX #0
                JSR CLOCKEXE
                DEC NMENUANZ
                BNE ASLEEPE
                PLA
                LDA #24
                LDX ENDURANCE
                BEQ ASLEEPB
                ASL
ASLEEPB         STA SLEEPCTR
                LDA HUNGERCTR
                BMI ASLEEPH
                LDA SICKPTR
                BNE ASLEEPH
                LDA #3
                CLC
                JSR CALCHTP
ASLEEPH         LDA #4
                CLC
                ADC SHAPENR
                STA V1+27
                LDA #1
;
ASLEEPPR        LDX SLEEPTXT
                LDY SLEEPTXT+1
                JMP GUPSTRING
;
;---
;
ICONCHK         LDX #0
                JSR ICONOFF
                LDA MAPFLG
                BNE ICONCHKA
                JSR ICONON
;
ICONCHKA        LDX #5
                JSR ICONOFF
                LDA INCENSE
                BEQ ICONCHKB
                JSR ICONON
;
ICONCHKB        LDX #7
                JSR ICONOFF
                LDA ARTEFAKTS+1
                LSR
                BCC ICONCHKC
                JSR ICONON
;
ICONCHKC        LDX #9
                JSR ICONOFF
                LDA SHAPE
                BNE ICONCHKD
                LDA SWIM
                BEQ ICONCHKD
                LDA MOMSTR
                BEQ ICONCHKD
                JSR ICONON
;
ICONCHKD        LDX #10
                JSR ICONOFF
                LDA ARTEFAKTS
                BPL ICONCHKE
                LDA MAPFLG
                BNE ICONCHKE
                JSR ICONON
;
ICONCHKE        LDX #12
                JSR ICONON
                LDA INFRA
                BNE ICONCHKF
                JSR ICONOFF
;
ICONCHKF        LDX #14
                JSR ICONON
                LDA UHR
                BNE ICONCHKG
                JSR ICONOFF
;
ICONCHKG        LDX #15
                JSR ICONOFF
                LDA ARTEFAKTS
                AND #%00001111
                BEQ ICONCHKH
                JSR ICONON
;
ICONCHKH        LDX #18
                JSR ICONOFF
                LDA HIDE
                BEQ ICONCHKI
                LDA SHAPE
                BNE ICONCHKI
                LDA ATTACKFLG
                BNE ICONCHKI
                JSR ICONON
;
ICONCHKI        LDX #2
                JSR ICONON
                LDX #13
                JSR ICONON
                LDA MAPFLG
                BNE ICONCHKJ
                JSR ICONOFF
                LDX #2
                JSR ICONOFF
;
ICONCHKJ        LDX #19
                JSR ICONOFF
                LDA KEY
                BEQ ICONCHKK
                LDA MAPFLG
                BEQ ICONCHKK
                JSR ICONON
;
ICONCHKK        LDX #8
                JSR ICONOFF
                LDA MSENSEI
                BEQ ICONCHKX
                JSR ICONON
ICONCHKX        RTS
;
;
ICONOFF         LDA ICONDAT,X
                ORA #128
                STA ICONDAT,X
                RTS
ICONON          LDA ICONDAT,X
                AND #15
                STA ICONDAT,X
                RTS
;
;---
;
ABALKEN         LDA BALKENFLG
                BEQ ABALKENX
                LDY #0
ABALKENA        LSR BALKENFLG
                BCC ABALKENB
                JSR SETBALKEN
ABALKENB        INY
                LDA MSENSEI
                BNE ABALKENC
                CPY #4
                BCC ABALKENA
                BCS ABALKENX
ABALKENC        CPY #5
                BCC ABALKENA
ABALKENX        LDA #0
                STA BALKENFLG
                RTS
;
;---
;
SETBALKEN       LDA MOMABIL,Y
                CMP #48
                BCC SETBALKE
                LDA #48
                STA MOMABIL,Y
SETBALKE        STA A
                LDA #2
                STA B
                LDA SETBALKDT,Y
                TAY
                LDA #VRAM3+800<
                LDX #VRAM3+800>
                STA ZPA
                STX ZPA+1
                LDX #CRAM+800>
                STA ZPB
                STX ZPB+1
                LDX #6
SETBALKA        LDA A
                CMP #8
                BCC SETBALKB
                SBC #8
                STA A
                LDA #BALKENCHR+8
                STA (ZPA),Y
                BNE SETBALKC
;
SETBALKB        ADC #BALKENCHR
                STA (ZPA),Y
                LDA #0
                STA A
SETBALKC        LDA B
                STA (ZPB),Y
                LDA #5
                STA B
                SEC
                LDA ZPA
                SBC #40
                STA ZPA
                STA ZPB
                BCS SETBALKD
                DEC ZPA+1
                DEC ZPB+1
SETBALKD        DEX
                BPL SETBALKA
                RTS
;
SETBALKDT       DAT 0,1,2,3,5
;
;---
;
CALCSTR         LDX #0
                DAT $2C
;
CALCAGI         LDX #1
                DAT $2C
;
CALCHLH         LDX #2
                DAT $2C
;
CALCHTP         LDX #3
                DAT $2C
;
CALCWIT         LDX #4
;
;
CALCABI         STA A
                BCC CALCAPL
                CPX #3
                BNE CALCAMI
                LDA #1
                ORA HITIRQFLG
                STA HITIRQFLG
CALCAMI         LDA MOMABIL,X
                SBC A
                BCS CALCAMIB
                CPX #3
                BNE CALCAMIA
                LDA #3
                JMP GAMEEND
CALCAMIA        LDA #0
                STA MOMABIL,X
                SEC
                BCS CALCABIX
CALCAMIB        STA MOMABIL,X
                CLC
                BCC CALCABIX
;
CALCAPL         ADC MOMABIL,X
                CMP #48
                BCC CALCAPLA
                LDA #48
CALCAPLA        CMP MAXABIL,X
                BCC CALCAPLB
                LDA MAXABIL,X
CALCAPLB        STA MOMABIL,X
;
CALCABIX        PHP
                LDA ZWEIERPOT,X
                ORA BALKENFLG
                STA BALKENFLG
                JSR SETHTP
                PLP
                RTS
;
;--- DAM 2BYTE
;
CALCDAM         LDA #0
                ASL A
                ROL
                STA B
                LDA MOMHTPCTR
                SEC
                SBC A
                STA MOMHTPCTR
                LDA MOMHTP
                SBC B
                STA MOMHTP
                BCS CALCDAMA
                LDA #2
                JMP GAMEEND
;
CALCDAMA        LDA #HTP
                ORA BALKENFLG
                STA BALKENFLG
CALCDAMX        RTS
;
; ---
;
KOLLISION       LDA SPRKOLFLG
                BEQ KOLLIS1X
                LDA SPRKOLVAR
                STA A
                LDX MAPFLG
                BNE KOLLIS2
;
;---
;
KOLLIS1         LDX #7
KOLLIS1A        STX AKTSPRITE
                LDA SMTYP,X
                BMI KOLLIS1B
                JSR KOLL1EXE
KOLLIS1B        DEX
                CPX #5
                BCS KOLLIS1A
KOLLIS1X        RTS
;
;---
;
KOLLIS2         LDX #7
                ROR
                ROR
                STA B
KOLLIS2A        LDA SMTYP,X
                BIT B
                BPL KOLLIS2B
                ASL A
                BCC KOLLIS2B
                ORA #%00100000
                DAT $2C
KOLLIS2B        AND #%11011111
                STA SMTYP,X
                DEX
                BNE KOLLIS2A
KOLLIS2X        RTS
;
;---
;
KOLL1EXE        LDA SMFIXPERS,X
                AND #64
                BNE KOLL1EXEX
                LDA #0
                JSR SPRBITPOS
                STX SATTPOSX
                STY SATTPOSY
                LDX AKTSPRITE
                LDA SATTPOSY
                BNE KOLL1EXEX
                LDA SATTPOSX
                BNE KOLL1EXEX
                DEX
                DEX
                DEX
                DEX
                LDY #0
                JSR GETHIT
                LDX AKTSPRITE
                LDA SMFIXPERS,X
                ORA #64
                STA SMFIXPERS,X
                LDA SMCOL,X
                BPL KOLL1EXEX
                JSR FBALLCHK
                JSR SPRITEOFF
KOLL1EXEX       RTS
;
; ---
;
INIT            LDA #0
                STA V+32
                STA V+33
                STA V+23
                STA V+29
                STA V+27
;
                LDA #10
                STA MCA
                LDA #0
                STA MCB
;
                LDX #$1C
SIDINIT         STA SID,X
                DEX
                BPL SIDINIT
                LDA #$11
                STA SID+19
                STA SID+20
                LDA #$81
                STA SID+18
;
                LDA #$C2
                STA ZPA+1
                LDA #$02
                STA ZPB+1
                LDA #0
                STA ZPA
                STA ZPB
                LDX #6
                JSR PCOPY
;
                LDA #$94
                STA ZPA+1
                LDA #$D8
                STA ZPB+1
                LDA #0
                STA ZPA
                STA ZPB
                LDX #4
                JSR PCOPY
;
;
                LDA #0
                LDY #VRAM2>
                STA ZPA
                STY ZPA+1
                LDX #4
                JSR PFILL
;
                LDA #0
                LDX #TEXTRAM>
                LDY #VRAM1>
                STA ZPA
                STA ZPB
                STX ZPA+1
                STY ZPB+1
                LDX #4
                JSR PCOPY
;
                CLI
                RTS
;
; ---
;
MAINSET         SEI
;
                LDA $02A6
                STA COUNTRY
                LDA #VRAM1>
                STA MOMVRAM
                LDA #VRAM2>
                STA NEXTVRAM
                LDA #0
                STA CHEATCTR
                STA ZSDELFLG
                STA LDPTR
                STA LDBYTECTR
                STA ICONFLG
                STA ZSANIFLG
                STA NPFLG
                STA NPCTR
                STA MAPFLG
                STA MINUTE
                STA TAG
                STA MONAT
                STA LIGHTFLG
                STA JAHR
                STA ENEMYFLG
                STA MONSCRFLG
                STA SHOPFLG
                STA SHADEFL
                STA INFRAFLG
                STA CHARMFLG
                STA FEARFLG
                STA MIRRORFLG
                STA HITIRQFLG
                STA MEQUIPFLG
                STA CNTRLFLG
                STA PLRHITCTR
                STA HIDEFLG
                STA CMPMOVFLG
                STA ZSMCFLG
                STA ENDFLG
                LDA #1
                STA PLKOLLFL
                STA MICON
                STA SPRKOLFLG
                STA BALKENFLG
                STA SLOWSPEED
                STA SLOWCTR
                LDA #3
                STA FICON
                STA SETJOBSPD
                STA SETSPRPTR
                LDA #7
                STA SCRBITZ
                STA SCRBITS
                STA SCROLLFL
                STA MAPMOVDIR
                STA OLDSTR
                LDA #255
                STA SHADECHR
                STA LDDIR
                STA LDDIR+7
                STA FIXENEMY
                STA SPRSCRFLG
                STA SNDTYP
                STA SNDTYP+1
                STA LSNDTYP
                STA LSNDTYP+1
                STA SOGFLG
                STA SOGCTR
                STA FREECHR
                STA CURSETYP
                STA BALKENFLG
                LDA #18
                STA ATTACKSPA
                LDA #6
                STA ATTACKZEI
                LDX #9
                LDA #0
SCLP            STA SPELLCTR,X
                DEX
                BPL SCLP
                RTS
;
;---
;
SETMAPCTR       STA A
                STX XREG
                LDA ATTACKFLG
                BNE SMAPCTRIN
;
                LDX #0
                LDA A
                LSR
                BCS SMAPCTRA
                INX
SMAPCTRA        LDA A
                BMI SMAPCTRB
;
                INC MAPCX32,X
                INC MAPCX128,X
                JMP SMAPCTRC
;
SMAPCTRB        DEC MAPCX32,X
                DEC MAPCX128,X
;
SMAPCTRC        LDA MAPFLG
                BNE SMAPCTRX
;
                LDA MAPCX128
                AND #127
                STA MAPCX128
                LDA MAPCY128
                AND #127
                STA MAPCY128
                JMP SMAPCTRX
;
SMAPCTRIN       LDA PLRDIR
                TAX
                LSR
                TAY
                LDA ATTACKZEI,Y
                CLC
                ADC SMAPCDAT,X
                STA ATTACKZEI,Y
;
SMAPCTRX        LDX XREG
                RTS
;
SMAPCDAT        DAT 255,1,255,1
;
;--- AUF STEED
;
ENTERSTED       LDA SHAPE
                BNE ESTEEDX
                LDA STEEDSTAT
                BNE ESTEEDPR
                LDA ATTACKFLG
                BEQ ESTEEDA
                JMP ICONMAIN
ESTEEDA         LDA #2
                STA SHAPE
                JSR PLRONSCR
                LDA #LAND
                JSR CHRONMAP
                LDA #0
                JSR ESTEEDPR
ESTEEDC         JSR WAITSTICK
                CLC
                BEQ LSTEEDIN
                STX PLRDIR
                LDA #255
                STA SHADEFL
                STA PLNEPOS
ESTEEDX         RTS
;
ESTEEDPR        LDX ESTEEDTXT
                LDY ESTEEDTXT+1
                JMP GUPSTRING
;
;
LEAVESTED       LDA #2
                JSR ESTEEDPR
                LDX #0
                STX SHADEFL
                JSR STEEDEXE
LSTEEDIN        PHP
                LDA #STEEDCHR
                JSR CHRONMAP
                LDX #0
                STX SHAPE
                DEX
                STX PLRDIR
                JSR PLRONSCR
                JSR MAPPOS
                JSR POSTOBLCK
                LDX #3
LSTEEDB         LDA A,X
                STA PLNEPOS,X
                DEX
                BPL LSTEEDB
                PLP
                BCC LSTEEDA
                LDA #1
                STA STEEDSTAT
                JMP ESTEEDPR
LSTEEDA         LDA #5
                JSR LTIMER
                RTS
;
;--- AUF SCHIFF
;
ENTERSHIP       LDA SHAPE
                BNE ESHIPX
                INC SHAPE
                JSR SETFILCHR
                JSR CHRONMAP
                JSR PLRONSCR
                LDA #7
                JSR NORMTEXT
                JSR MYSHIPCHK
                STA OWNSHIP
                BNE ESHIPA
                LDX SHPDAM
                LDY SHPDAMCTR
                STX SHPSTATPF
                STY SHPSTATPF+1
                LDX #0
                LDY #10
                STX SHPDAM
                STY SHPDAMCTR
ESHIPA          LDX ESHIPTXT
                LDY ESHIPTXT+1
                JSR GUPSTRING
ESHIPX          RTS
;
;
LEAVESHIP       JSR RIGHTPOS
                BCS LSHIPX
                LDA MAPFLG
                BEQ LSHIPA
                LDA #CSHIPCHR
                DAT $2C
LSHIPA          LDA #MSHIPCHR
LSHIPIN         PHA
                JSR CHRONMAP
                LDA CFILLSWIT
                STA CFILLCHR
                LDA #0
                STA SHAPE
                JSR PLRONSCR
                PLA
                CMP #WASSER+64
                BEQ LSHIPXX
                LDA OWNSHIP
                BNE LSHIPD
                LDX SHPSTATPF
                LDY SHPSTATPF+1
                STX SHPDAM
                STY SHPDAMCTR
                JMP LSHIPC
LSHIPD          JSR MYSHIPSET
LSHIPC          LDA #0
                STA OWNSHIP
                DAT $2C
LSHIPX          LDA #1
                LDX LSHIPTXT
                LDY LSHIPTXT+1
                JSR GUPSTRING
LSHIPXX         RTS
;
;
STEEDEXE        LDY #96
                LDX PLRDIR
                INX
STEEDEXEA       TXA
                PHA
                TYA
                PHA
                JSR PLAYERB
                PLA
                TAY
                PLA
                TAX
                LDA PLRRAM1
                CMP PLRRAM2
                BNE STEEDEXEX
                AND #63
                CMP #LAND
                BNE STEEDEXEX
                DEY
                BNE STEEDEXEA
                CLC
                RTS
STEEDEXEX       SEC
                RTS
;
;
;
MYSHIPCHK       JSR MAPPOS
                LDA MAPFLG
                BNE MYSHPCITY
                JSR POSTOBLCK
                LDX #3
MYSHPMAPA       LDA SHIPPOS,X
                CMP A,X
                BNE MYSHPCHKX
                DEX
                BPL MYSHPMAPA
MYSHPCHKY       LDA #255
                STA SHIPPOS
                LDA #1
                RTS
MYSHPCHKX       LDA #0
                RTS
;
MYSHPCITY       LDA CITYNR
                CMP #38
                BEQ MYSHPCHKY
                LDA PLRPOSX
                LSR
                CMP SHIPPOS
                BNE MYSHPCHKX
                LDA PLRPOSY
                LSR
                CMP SHIPPOS+1
                BNE MYSHPCHKX
                LDA CITYNR
                CMP SHIPPOS+2
                BNE MYSHPCHKX
                LDA SHIPPOS+3
                BPL MYSHPCHKX
                BMI MYSHPCHKY
;
;
;
MYSHIPSET       JSR MAPPOS
                LDA MAPFLG
                BNE MYSHPSETB
                JSR POSTOBLCK
                LDX #3
MYSHPSETA       LDA A,X
                STA SHIPPOS,X
                DEX
                BPL MYSHPSETA
                RTS
;
MYSHPSETB       LDA PLRPOSX
                LSR
                STA SHIPPOS
                LDA PLRPOSY
                LSR
                STA SHIPPOS+1
                LDA CITYNR
                STA SHIPPOS+2
                LDA #255
                STA SHIPPOS+3
                RTS
;
;
;---
;
TELFIELD        LDA GATSYMBL
                BNE TELFIELDA
                LDX TELFLDTXT
                LDY TELFLDTXT+1
                JMP GUPSTRING
;
TELFIELDA       STX FOUNDVAR
                JSR LOADSTOP
                DEC GATSYMBL
                LDA #6
                JSR SETVOICE1
                LDA #255
                STA INITFLG
                LDY #8
TELFIELDD       LDX #7
TELFIELDE       ASL ZSRAM1+1944,X
                LSR ZSRAM1+1968,X
                DEX
                BPL TELFIELDE
                LDA #1
                JSR LTIMER
                DEY
                BNE TELFIELDD
                LDX FOUNDVAR
                LDA TELFLDDAT,X
                TAX
TELFIELDC       JSR CITYLOAD
                BCS TELFIELDC
                LDA #0
                STA INITFLG
                LDA #12
                JSR SETVOICE1
                JMP TELFAGE
;
TELFLDDAT       DAT 34,19,0,33,25,18,29,14,31,11,36,32,21
;
;---
;
MAGFIELD        LDA CMFPOS+2
                ASL
                ASL
                TAX
                LDY #0
MAGFIELDA       LDA GPOSRAM,X
                STA PLRPOSX,Y
                INX
                INY
                CPY #4
                BCC MAGFIELDA
                LDA PLRPOSY
                SBC #1
                STA PLRPOSY
                BCS MAGFIELDC
                DEC PLRPOSY+1
MAGFIELDC       LDA #12
                JSR SETVOICE1
                JSR ZSDEL
                JSR ESTOP
                LDA #255
                STA INITFLG
MAGFIELDB       JSR MAPLOAD
                BCS MAGFIELDB
                LDA #0
                STA INITFLG
                JMP TELFAGE
;
;
;
ENDLOAD         LDA LIGHTFLG
                BNE ENDLOADA
                JMP ICONMAIN
ENDLOADA        JSR RESTLOAD
                LDA RIDDLES
                AND RIDDLES+1
                CMP #255
                BNE ENDLOADX
                LDA SHAPENR
                STA V1+27
ENDLOADB        LDA #3
                JSR DISKWAIT
                BCS ENDLOADB
                LDA #2
                JSR ENDPR
                LDA #200
                JSR EINLEIT
                LDA #0
                JSR ENDPR
                JMP GAMEENDIN
;
ENDLOADX        LDA #3
                JMP ENDPR
;
;
;
CITYLOAD        STX CITYNR
                CPX #40
                BCC CITYLOADF
                JMP ENDLOAD
CITYLOADF       LDA #0
                STA ENEMYFLG
                JSR RESTLOAD
                LDA SHAPENR
                STA V1+27
                LDA CITYNR
                CMP #20
                BCC CITYLOADA
                LDA #6
                DAT $2C
CITYLOADA       LDA #5
;
                JSR DISKWAIT
                BCC CITYLOADC
                LDA #0
                JSR NPRINT
                INC ENEMYFLG
                LDX CITYNR
                SEC
                RTS
;
CITYLOADC       JSR SETLDFLGS
                LDA #1
                STA MAPFLG
                JSR ZSLOAD
                LDA CURSES
                AND #4
                BEQ CITYLOADB
                LDX #0
                LDA #TEXTRAM+$06A0>
                JSR CURSELOAD
CITYLOADB       LDA CITYNR
                CMP #20
                BCC CITYLOADE
                SBC #20
CITYLOADE       LDY #30
CITYLDIN        JSR MULT8BIT
                TAX
                JSR GETTUS
                STX NTRACK
                STY NSECTOR
                LDX #MAPRAM<
                LDY #MAPRAM>
                LDA #16
                JSR NLOAD
                LDX #CDATRAM<
                LDY #CDATRAM>
                LDA #2
                JSR NLOAD
                LDA NTRACK
                PHA
                LDA NSECTOR
                PHA
                JSR SETCSHIP
                LDA CTYPSPD
                JSR MAPLOADR1
                LDA SHAPE
                BNE CITYLOADG
                LDA CDIRSHAPE
                STA V1+27
CITYLOADG       INC ENEMYFLG
                JSR SPRONSCR
                LDA INITFLG
                BNE CITYLOADD
                LDA #7
                JSR NORMTEXT
                LDA #4
                JSR MAINMENPR
                JSR PRSTRING
                LDX #CITYNAME<
                LDY #CITYNAME>
                JSR PRSTRING
                LDA #1
                JSR NPRINT
                JSR NPRINT
CITYLOADD       PLA
                STA NSECTOR
                PLA
                STA NTRACK
                LDX #TEXTRAM<
                LDY #TEXTRAM>
                LDA #12
                JSR NLOAD
                CLC
CITYLOADX       RTS
;
;---
;
MAPLOAD         LDA #4
                JSR DISKWAIT
                BCC MAPLOADB
                LDA #0
                JSR NPRINT
                SEC
                RTS
;
MAPLOADB        JSR SETLDFLGS
                JSR ZSLOAD
                LDA CURSES
                AND #4
                BEQ MAPLOADD
                LDA #34
                LDY #9
                STA NTRACK
                STY NSECTOR
                LDX #ZSRAM2<
                LDY #ZSRAM2>
                LDA #1
                JSR NLOAD
MAPLOADD        LDA #0
                STA MAPFLG
                STA STATUEFLG
                LDA INITFLG
                BNE MAPLOADA
                LDA CITYNR
                ASL
                ASL
                TAX
                LDY #0
MAPLOADC        LDA CPOSRAM,X
                STA PLRPOSX,Y
                INX
                INY
                CPY #4
                BNE MAPLOADC
;
MAPLOADA        JSR GETMAP
                LDA #5
                JSR MAPLOADR1
                LDA #4
                CLC
                ADC SHAPENR
                STA V1+27
                LDA CURSETYP
                STA FIXENEMY
                INC ENEMYFLG
                LDA INITFLG
                BNE MAPLOADX
                LDA #8
                JSR NORMTEXT
                LDX #REGNAME<
                LDY #REGNAME>
                JSR PRSTRING
MAPLOADX        CLC
                RTS
;
;---
;
EXITCHK         LDA PLRX128
                ORA PLRY128
                BPL EXITCHKX
                JSR MAPLOAD
                LDA #255
EXITCHKX        RTS
;
;
;
SETLDFLGS       LDA #0
                STA ENEMYFLG
                STA CHARMFLG
                STA CNTRLFLG
                STA ATTACKFLG
                RTS
;
;
MAPLOADR1       PHA
                JSR ESTOP
                JSR SETPLRSPR
                LDA #0
                STA V1
                STA SCROLLFL
                JSR ZSDEL
                JSR ZSDATCOPY
                JSR WSPRLOAD
                JSR LIGHTCHK
                JSR GETPOSPTR
                JSR SETFILCHR
                JSR MAPONSCR
                LDA CFIXTYP
                STA FIXENEMY
                JSR ZSFILL
                LDA #1
                STA V1
                PLA
                STA SETJOBSPD
                JMP ESTOP
;
;
ZSLOAD          LDA #35
                LDY #6
                STA NTRACK
                STY NSECTOR
                LDX #TEXTRAM<
                LDY #TEXTRAM>
                LDA #10
                JMP NLOAD
;
;
SETFILCHR       LDA SHAPE
                BEQ STFILCHRX
                LDA CFILLCHR
                STA CFILLSWIT
                LDA #WASSER+64
                STA CFILLCHR
STFILCHRX       RTS
;
;
WSPRLOAD        LDA #34
                LDY #13
                STA NTRACK
                STY NSECTOR
                LDX #EDATRAM<
                LDY #EDATRAM>
                LDA #2
                JSR NLOAD
                LDX #WSPRRAM<
                LDY #WSPRRAM>
                LDA #8
                JSR NLOAD
WSPRLOADX       RTS
;
;---
;
NCHARLOAD       LDA #17
                DAT $2C
;
CHARLOAD        LDA #18
CHARLOADA       LDY #18
                STY NTRACK
                STA NSECTOR
                LDX #CHDT<
                LDY #CHDT>
                LDA #1
                JSR NLOAD
                CLC
CHARLOADX       RTS
;
;---
;
CHARSAVE        LDA #18
                STA NTRACK
                STA NSECTOR
                LDX #CHDT<
                LDY #CHDT>
                LDA #1
                JMP NSAVE
;
;---
;
SAVEGAME        LDA ATTACKFLG
                BNE SAVEGAMEF
                LDA MAPFLG
                BEQ SAVEGAMEA
                LDA CITYNR
                CMP #38 ; MOKUTEKI
                BNE SAVEGAMEA
SAVEGAMEF       LDA #0
                JMP NORMTEXT
;
SAVEGAMEA       JSR MAPPOS
                LDA MAPFLG
                BEQ SAVEGAMEB
                CLC
                JSR DOORSET
SAVEGAMEB       SEC
                JSR PCLOCKSET
                LDA #3
                JSR DISKWAIT
                BCS SAVEGAMEX
;
                JSR CHARSAVE
                LDA MAPFLG
                BEQ SAVEGAMEC
                LDA CITYNR
                CMP #20
                BCC SAVEGAMED
                LDA #6
                DAT $2C
SAVEGAMED       LDA #5
                DAT $2C
SAVEGAMEC       LDA #4
SAVEGAMEE       JSR DISKWAIT
                BCS SAVEGAMEE
SAVEGAMEX       JMP PTIMEXE
;
;
;
PTIMEXE         SEC
                JSR PCLOCKSET
                LDA #0
                JSR PTIMEXEPR
                LDX PTIME+4
                LDY #0
                CLC
                JSR BYTEASC
                LDA #1
                JSR PTIMEXEPR
;
                LDA PTIME+3
                CMP #146
                BEQ PTIMEXEA
                CMP #18
                BNE PTIMEXEB
                LDA #0
                DAT $2C
PTIMEXEA        LDA #128
PTIMEXEB        JSR BCDTODEZ
                LDY #0
                CLC
                JSR BYTEASC
                LDA #2
                JSR PTIMEXEPR
;
                LDA PTIME+2
                AND #127
                JSR BCDTODEZ
                LDY #0
                CLC
                JSR BYTEASC
                LDA #3
;
PTIMEXEPR       LDX PTIMETXT
                LDY PTIMETXT+1
                JMP GUPSTRING
;
BCDTODEZ        TAY
                AND #15
                STA A
                TYA
                AND #127
                LSR
                LSR
                LSR
                LSR
                TAX
                LDA BTDDAT,X
                CLC
                ADC A
                INY
                BPL BCDTODEZX
                ADC #12
BCDTODEZX       TAX
                RTS
;
BTDDAT          DAT 0,10,20,30,40,50
;
;---
;
SPRONSCR        LDA #0
                STA PLRDIR
                LDA #10
                STA FIXPERS0+1
SPRONSCRA       JSR FIXPERSIN
                DEC FIXPERS0+1
                BPL SPRONSCRA
                LDA #0
                STA FIXPERS0+1
                STA V1+2
                RTS
;
;---
;
ZSDATCOPY       LDA LIGHTFLG
                BEQ ZSDATCPYF
                JSR LIGHTCEXE
ZSDATCPYF       LDA #0
                STA LIGHTFLG
                STA MINUTE
                LDA MAPFLG
                BEQ ZSDATCPYC
                LDA CLANDCHR
                BMI ZSDATCPYC
;
                AND #63
                PHA
                LDY #32
                JSR MULT8BIT
                STA ZPA
                TYA
                CLC
                ADC #ZSRAM1>
                STA ZPA+1
                LDY #31
ZSDATCPYA       LDA (ZPA),Y
                STA TEXTRAM+2464,Y
                DEY
                BPL ZSDATCPYA
                PLA
                TAX
                LDA ZSKOLDAT,X
                STA TEXTRAM+429
                LDA ZSCASTDAT,X
                STA TEXTRAM+493
                TXA
                ASL
                ASL
                TAY
                LDX #0
ZSDATCPYB       LDA ZS1FARBDT,Y
                STA TEXTRAM+244,X
                INY
                INX
                CPX #4
                BCC ZSDATCPYB
;
ZSDATCPYC       LDX #0
ZSDATCPYD       LDA TEXTRAM,X
                STA ZS1FARBDT,X
                LDA TEXTRAM+256,X
                STA ZSANIDAT,X
                INX
                BNE ZSDATCPYD
                LDA #TEXTRAM+512<
                LDY #TEXTRAM+512>
                STA ZPA
                STY ZPA+1
                LDA #ZSRAM1<
                LDY #ZSRAM1>
                STA ZPB
                STY ZPB+1
                LDX #8
                JMP PCOPY
;
;---
;
GETHIT          STX SCHLAEGER
                STY OPFER
                CPX #0
                BNE GETWPNE
;
GETWPNP         LDA SMWEAPON
                AND #31
                TAY
                LDA MOMSTR
                LSR
                LSR
                LSR
                LSR
                CLC
                ADC SHOTDAM,Y
                STA A ;DAMAGE
;
                LDA MOMSTR
                BIT SMWEAPON
                BPL GETWPNPB
                LDA MOMDEX
GETWPNPB        LDX #3
                CPY #16
                BCS GETWPNPA
                LDX MOMSKILL
GETWPNPA        CLC
                ADC SHOTHIT,Y
                DEX
                BPL GETWPNPA
                STA E
                LSR E
                BPL GETWPNEA
;
;
GETWPNE         LDA SMDAM,X
                STA A
                LDA #0
                STA E
                LDA SMHIT,X
GETWPNEA        JSR GHRANDOM
                STA B
;
;
;
GETHITA         LDY OPFER
                BNE GETARME
;
GETARMP         LDX MOMARMOR
                LDA MOMDEX
                CLC
                ADC PARMOR,X
                STA E
                LSR E
                BPL GETARMEA
;
GETARME         LDA #0
                STA E
                LDA SMAC,Y
GETARMEA        JSR GHRANDOM
                STA C
;
;
GETHITB         LDY OPFER
                BNE GETHITBA
                LDA SPELLCTR+3
                BNE GETHITX
                LDA RANDOM
                AND #15
                BEQ GETHITNO
                CMP #15
                BEQ GETHITYES
GETHITBA        LDA C
                CMP B
                BCS WPNDAM
;
;
GETHITYES       LDA ZWEIERPOT,Y
                ORA HITIRQFLG
                STA HITIRQFLG
                LDA A
                JSR GETDAMAGE
GETHITNO        JSR ARMDAM
GETHITX         RTS
;
;
WPNDAM          LDA SCHLAEGER
                BNE WPNDAMX
                LDX SMWEAPON
                CPX #16
                BCS WPNDAMX
                LDA #9
                JSR WPNDAMCLC
                BCC WPNDAMX
                LDA #19
                STA MOMWEAPON
                JSR SETWPNSHP
WPNDAMX         RTS
;
;
ARMDAM          LDA OPFER
                BNE WPNDAMX
                LDA MOMARMOR
                CMP #8
                BCS WPNDAMX
                ADC #16
                TAX
                LDA #10
                JSR WPNDAMCLC
                BCC WPNDAMX
                LDA #8
                STA MOMARMOR
                JMP SETARMSHP
;
;
WPNDAMCLC       LDY RANDOM
                CPY #255
                BCC WPNDAMX
                STX XREG
                JSR NORMTEXT
                LDX XREG
                INC DAMAGECTR,X
                LDA DAMAGECTR,X
                PHA
                CLC
                ADC #12
                JSR NORMTEXT
                LDX XREG
                PLA
                CMP #3
                BCC WPNDAMX
                DEC WAREN,X
WPNDDAMX        RTS
;
PARMOR          DAT 30,50,70,95,120,145,170,207,0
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
;---
;
GETDAMAGE       CPY #0     ;A=DAM,Y=TYP
                BNE GETDAMA
                JMP CALCDAM
;
GETDAMA         LDA RANDOM
                CMP #245
                BCS GETDAMB
                LDA SMHPTS,Y
                SEC
                SBC A
                STA SMHPTS,Y
                BCC GETDAMB
GETDAMX         RTS
;
GETDAMB         LDA RANDOM
                AND #7
                STA A
                LDA SMTYP,Y
                AND #31
                TAX
                LDA EEXP,X
                CLC
                ADC PLREXPCTR
                STA PLREXPCTR
                LDA RANDOM
                AND #63
                ADC PLRTRCTR
                STA PLRTRCTR
;
                TYA
                TAX
                CLC
                ADC #4
                TAY
                JSR SPRITEOFF
                TYA
                TAX
                JMP SPRITEOFF
;
;---
;
STEEDDIR        LDA SHAPE
                CMP #2
                BNE STEEDDIRX
                DEX
                BMI STEEDDIRA
                TXA
                INX
                CMP PLRDIR
                BNE STEEDDIRX
STEEDDIRA       LDX PLRDIR
                INX
STEEDDIRX       RTS
;
;---
;
PLRONSCR        JSR SETWPNSHP
                JSR SETARMSHP
                JSR SPELLCOPY
                LDX SHAPE
                LDA PONSCRDTA,X
                STA SHAPENR
                CLC
                ADC #4
                STA V1+27
                LDA PONSCRDTB,X
                BEQ PLRONSCRA
                STA V1+19
                STA SMCOL
PLRONSCRA       LDA #%00011111
                STA BALKENFLG
                JMP DISPLAY
;
PONSCRDTA       DAT FMS,FSS,FHS
PONSCRDTB       DAT 0,SHIPCOL,STEEDCOL
;
;
;
CHRONMAP        PHA
                JSR RIGHTPOS
                JSR RAMPOS
                PLA
                LDY #0
                STA (ZPA),Y
                JMP MAPONSCR
;
;---
;
FBALLCHK        LDA SMTYP,X
                AND #31
                CMP #16
                BEQ FBALLCHKA
                CLC
                RTS
FBALLCHKA       TXA
                PHA
                LDA SMXPOS,X
                LDY SMYPOS,X
                TAX
                JSR CTRTORAM
                LDA #FEUERCHR
                STA (ZPA),Y
                LDA #11
                JSR SETVOICE2
                LDA SCROLLFL
                BPL FBALLCHKB
                JSR MAPONSCR
FBALLCHKB       PLA
                TAX
                SEC
                RTS
;
;
SHIPCHK         LDA SHPDAMCTR
                BPL SHIPCHKX
                LDA #10
                STA SHPDAMCTR
                INC SHPDAM
                LDA SHPDAM
                AND #127
                CMP #3
                BCC SHIPCHKA
SHIPCHKB        LDA #WASSER+64
                JSR LSHIPIN
                LDA #255
                STA SHIPPOS
                LDA #0
                STA SHPDAM
                LDA #3
;
SHIPCHKA        CLC
                ADC #12
                PHA
                LDX SHPDAMTXT
                LDY SHPDAMTXT+1
                JSR PRSTRING
                PLA
                JSR NORMTEXT
SHIPCHKX        RTS
;
;
;
SETCSHIP        LDA SHIPPOS+3
                BPL SETCSHIPX
                LDA SHIPPOS+2
                CMP CITYNR
                BNE SETCSHIPX
                LDX SHIPPOS
                LDY SHIPPOS+1
                JSR CTRTORAM
                LDA #CSHIPCHR
                STA (ZPA),Y
SETCSHIPX       RTS
;
SETSTATUE       LDA STATUEFLG
                BEQ SETCSHIPX
                JMP STATUEEXE
;
;
TELFAGE         LDA RANDOM
                AND #7
                CLC
                ADC AGE
                STA AGE
                CMP #80
                BCC TELFAGEX
                LDA #1
                JMP GAMEEND
TELFAGEX        RTS
;
;
CLRDISPL        LDA #CRAM+UPOS<
                LDY #CRAM+UPOS>
                STA ZPA
                STY ZPA+1
                LDX #5
CLRDISPLA       LDY #20
                LDA #8
CLRDISPLB       STA (ZPA),Y
                DEY
                BPL CLRDISPLB
                LDA ZPA
                CLC
                ADC #40
                STA ZPA
                BCC CLRDISPLC
                INC ZPA+1
CLRDISPLC       DEX
                BNE CLRDISPLA
                RTS
;
;
GAMEEND         PHA
                JSR ESTOP
                JSR LOADSTOP
                LDA #255
                STA FREECHR
                LDA #0
                STA SHAPE
                STA FREECTR
                LDX #7
GAMEENDC        STA MOMABIL,X
                DEX
                BPL GAMEENDC
                STX ICONFLG
                JSR PLRONSCR
                JSR SETPLRSPR
                JSR CLRDISPL
                LDA #0
                STA V1
                JSR NPRINT
                LDA #9
                JSR SETVOICE1
                PLA
                BMI GAMEENDA
                PHA
                LDX STATTXT
                LDY STATTXT+1
                JSR PRSTRING
                PLA
                JSR GAMENDPR
                LDA #0
                JSR GAMENDPR
                LDA #1
                JSR NORMTEXT
GAMEENDIN       LDA CURSES
                AND #4
                BEQ GAMEENDB
                LDA #34
                LDY #8
                STA NTRACK
                STY NSECTOR
                LDX #ZSRAM2<
                LDY #ZSRAM2>
                LDA #1
                JSR NLOAD
GAMEENDB        JSR WAITSTICK
;
GAMEENDA        LDA #3
                JSR DISKWAIT
                BCS GAMEENDA
                JMP WARMSTART
;
GAMENDPR        LDX GAMENDTXT
                LDY GAMENDTXT+1
                JMP GUPSTRING
;
;
;
EINLEIT         PHA
                JSR ESTOP
                LDA #0
                STA V1
                STA ENDFLG
                LDY #WSPRRAM+2048>
                STA ZPA
                STY ZPA+1
                LDY #TEXTRAM+1024>
                STA ZPB
                STY ZPB+1
                LDX #8
                JSR PCOPY
                LDA #255
                STA ZSANIFLG
                JSR ZSDEL
                LDA #31
                LDY #14
                STA NTRACK
                STY NSECTOR
                LDX #ZSRAM1<
                LDY #ZSRAM1>
                LDA #8
                JSR NLOAD
                LDX #MAPRAM<
                LDY #MAPRAM>
                LDA #14
                JSR NLOAD
                LDX #WSPRRAM<
                LDY #WSPRRAM>
                LDA #14
                JSR NLOAD
                LDX #TEXTRAM<
                LDY #TEXTRAM>
                LDA #3
                JSR NLOAD
                PLA
                JSR TEXTRAM
                LDA #0
                LDY #TEXTRAM+1024>
                STA ZPA
                STY ZPA+1
                LDY #WSPRRAM+2048>
                STA ZPB
                STY ZPB+1
                LDX #8
                JSR PCOPY
                CLC
                RTS
;
;
ENDPR           LDX ENDTXT
                LDY ENDTXT+1
                JMP GUPSTRING

