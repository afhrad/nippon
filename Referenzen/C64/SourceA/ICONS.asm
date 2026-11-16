;
;iconroutinen
;
                JMP ICONIN
;
                DAT 1,2,4,8,16,32,64,128
;
;---
ICONIN          INC ICONFLG
                LDA #9
                JSR SETVOICE1
ICONMAINC       JSR JOYSTICK
                BEQ ICONMAINC
                LDA #2
                JSR LTIMER
ICONMAINE       LDA #35
                STA ICONSPD
ICONMAINA       JSR LDMAPEXE
                JSR JOYSTICK
                BEQ ICONJMP
                DEX
                BMI ICONMAINE
                CPX #2
                BCC ICONJMPX
;
                DEX
                DEX
                LDA ICONSPD
                CMP #20
                BCC ICONMAINB
                SBC #3
                STA ICONSPD
ICONMAINB       CPX ICONDIR
                BEQ ICONMAIND
                LDA #35
                STA ICONSPD
ICONMAIND       STX ICONDIR
                JSR NEXTICON
                JSR SETICON
                JSR MOVEICON
                JMP ICONMAINA
;
ICONJMP         LDX MICON
                LDA V3+23,X
                SEC
                SBC #44
                CMP #6
                BEQ ICONJMPC
                JSR CHEATTST
ICONJMPC        TAY
                ASL
                TAX
                LDA ICONDAT,Y
                BPL ICONJMPA
                LDA #0
                JSR NORMTEXT
                JMP ICONJMPX
;
ICONJMPA        LDA ICNJMPDAT,X
                STA ICONJMPB+1
                LDA ICNJMPDAT+1,X
                STA ICONJMPB+2
                LDA #9
                JSR SETVOICE1
                JSR RESTLOAD
ICONJMPB        JSR ICON1
ICONJMPX        LDA #255
                STA ICONFLG
                STA SPRKOLFLG
                LDA #2
                JSR LTIMER
                RTS
;
ICNJMPDAT       DAT ICON1,ICON2,ICON3,ICON4,ICON5,ICON6,ICON7,ICON8,ICON9,ICON10
                DAT ICON11,ICON12,ICON13,ICON14,ICON15,ICON16,ICON17,ICON18
                DAT ICON19,ICON20
;
;---
;
MOVEICON        LDA MICONDAT,X
                STA MOVEICONB
                LDA #36
                STA A
MOVEICONA       LDA ICONSPD
                SEC
                JSR MAINTIMER
                LDX #6
MOVEICONB       INC V3+7,X
                DEX
                DEX
                BPL MOVEICONB
                CLC
                JSR MAINTIMER
                DEC A
                BNE MOVEICONA
;
                LDA ICONDIR
                EOR #1
                TAX
                LDA SICONDAT,X
                LDX #0
MOVEICONC       CMP V3+7,X
                BEQ MOVEICOND
                INX
                INX
                BNE MOVEICONC
MOVEICOND       TXA
                LSR
                STA FICON
                LDX #0
MOVEICONE       LDA V3+7,X
                CMP #176
                BEQ MOVEICONF
                INX
                INX
                BNE MOVEICONE
MOVEICONF       TXA
                LSR
                STA MICON
                RTS
;
MICONDAT        DAT $DE,$FE
;
;
SETICON         LDX ICONDIR
                LDA FICON
                ASL
                TAY
                LDA SICONDAT,X
                STA V3+7,Y
                RTS
;
SICONDAT        DAT 248,104
;
;
NEXTICON        LDX ICONDIR
                LDA NICONDAT,X
                LDY #0
NEXTICONA       CMP V3+7,Y
                BEQ NEXTICONB
                INY
                INY
                BNE NEXTICONA
;
NEXTICONB       TYA
                LSR
                TAY
                LDX FICON
                LDA V3+23,Y
                SEC
                SBC #44
                TAY
;
                JSR NEXTICON1
                STA V3+17,X
                CLC
                TYA
                ADC #44
                STA V3+23,X
                RTS
;
NEXTICON1       LDA ICONDIR
                BNE NICON1A
                INY
                CPY #20
                BCC NICON1X
                LDY #0
                BEQ NICON1X
NICON1A         DEY
                BPL NICON1X
                LDY #19
NICON1X         LDA ICONDAT,Y
                BMI NEXTICON1
                RTS
;
NICONDAT        DAT 212,140
;
;
CHEATTST        PHA
                LDX CHEATCTR
                CMP CHTDAT,X
                BNE CHEATTSTA
                INC CHEATCTR
                BNE CHEATTSTX
CHEATTSTA       LDA # 0
                STA CHEATCTR
CHEATTSTX       PLA
                RTS
CHTDAT          DAT 11, 1, 17
; ESSEN,LAUFEN,SCHLAFEN,PROGRAMM
;
;
;
ICON1           LDA ATTACKFLG
                BNE ICON1X
                LDX ICON1TXT
                LDY ICON1TXT+1
                JSR PRSTRING
                LDX #0
                STX PLRTRCTR
                STX PLREXPCTR
                STX FOUNDVAR
                INX
ICON1A          STX AKTSPRITE
                LDA SMTYP,X
                BMI ICON1B
                JSR PRTYPIN
                LDX AKTSPRITE
                LDA SMTYP,X
                ORA #64
                STA SMTYP,X
                INC FOUNDVAR
ICON1B          INX
                CPX #4
                BCC ICON1A
                LDA FOUNDVAR
                STA ATTACKFLG
                BNE ICON1X
                LDA #19
                JMP NORMTEXT
ICON1X          RTS
;
;---
;
ICON2           LDA ATTACKFLG   ;WALK
                BEQ ICON2B
;
                LDA #0
                STA ATTACKFLG
                JSR ICON2PR
                LDX #0
                LDA SHAPE
                BNE ICON2C
                LDA PLRTRCTR
                JSR GOLDZU
                LDX PLRTRCTR
                LDY #0
                CLC
                JSR BYTEASC
                LDA #11
                JSR NORMTEXT
                LDA #0
                JSR ICN5R2PRA
                LDA #1
                JSR NPRINT
ICON2C          LDA PLREXPCTR
                TAX
                CLC
                ADC EXPCTR
                STA EXPCTR
                BCC ICON2A
                INC EXPCTR+1
                BNE ICON2A
                DEC EXPCTR+1
ICON2A          LDY #0
                CLC
                JSR BYTEASC
                LDA #1
                JSR ICON2PR
;
                JMP ATTCKEND
;
;
ICON2B          LDA SHAPE
                BEQ ICON2X
                JMP LEAVESHIP
;
                IFN CHEATMODE
ICON2X          INC STUNDE
                LDY #1
                LDX #0
                JMP CLOCKEXE
                END
                IFZ CHEATMODE
ICON2X          RTS
                END
;
ICON2PR         LDX ICON2TXT
                LDY ICON2TXT+1
                JMP GUPSTRING
;
;---
;
ICON3           LDA SPRKOLVAR
                LSR
                BCS ICON3A
ICON3AA         LDA #0
                STA SPELLCTR
                CLC
                JMP PRTYP
;
ICON3A          JSR NEARSPR
                TXA
                BEQ ICON3AA
                STA TALKSPR
                LDA #0
                STA SPRKOLFLG
                LDY #7
ICON3AB         CPY TALKSPR
                BEQ ICON3AC
                LDA SMTYP,Y
                AND #%11011111
                STA SMTYP,Y
ICON3AC         DEY
                BNE ICON3AB
                LDA SMTYP,X
                AND #31
                CMP #BUDDHA
                BEQ ICON3AA
ICON3IN         LDA SMFIXPERS,X
                AND #15
                STA TALKPERS
                SEC
                JSR PRTYP
                LDA #1
                JSR NPRINT
                LDA TALKSPR
                CMP #4
                BCC ICON3BA
                LDY TALKPERS
                LDA CURSES
                AND #2
                BEQ ICON3AD
                LDA FIXPTYP,Y ;KEIN
                BPL ICON3AE   ;HAENDLER
                LDA FIXPSHOP,Y
                AND #15
                CMP #8  ;MAGIC
                BEQ ICON3AD
ICON3AE         JMP ICON3X
;
ICON3AD         JSR PRNAME
                JSR WAITBUTTN
                LDA SPELLCTR
                BNE ICON3BB
                LDA QHEADTXT
                LDY QHEADTXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDA #%10000001
                STA NMENUFLG
                LDA #7
                LDX QUESTTXT
                LDY QUESTTXT+1
                JSR NMENU
;
                CMP #7
                BCC ICON3B
ICON3AX         LDA #0
                STA SPELLCTR
                JMP NOTALKPR
;
ICON3B          STA TALKMEN
                JSR TALKAKT
                BCC ICON3X
ICON3BB         LDA TALKSPR
                CMP #4
                BCS ICON3C
ICON3BA         TAY
                LDA #0
                STA SPELLCTR
                LDA CURSES
                AND #2
                BNE ICON3AE
                LDA SMTYP,Y
                AND #31
                LDX #MTEXTLIST< ;RANDOM
                LDY #MTEXTLIST> ;PERSON
                JMP GUPSTRING
;
ICON3C          LDA SPELLCTR
                BNE ICON3D
                LDY TALKPERS
                LDA FIXPTYP,Y ;HAENDLER
                BMI ICON3G
ICON3G          LDA FIXPTLKDT,Y ;WILL
                BMI ICON3X      ;NICHT
                LDY TALKMEN
                AND ZWEIERPOT,Y ;ANGESPR
                BNE ICON3D      ;WERDEN
                LDY TALKPERS
;
                IFZ CHEATMODE
;
                LDA FIXPTLKDT,Y
                ORA #128
                STA FIXPTLKDT,Y
;
                END
;
ICON3X          LDA #0
                STA SPELLCTR
                LDX TALKSPR
                LDA SMTYP,X
                AND #31
                TAX
                LDA ENAMEDAT,X
                AND #3
                CLC
                ADC #1
                JMP NOTALKPR
;
;
ICON3D          LDA #0
                JSR NPRINT
                LDY TALKPERS
                LDA FIXPTYP,Y
                STA TALKSPR
                LDA FIXPTXTL,Y ;AUSGABE
                TAX            ;HAUPTTXT
                LDA FIXPTXTH,Y
                TAY
                JSR PRSTRING
                JSR WAITBUTTN
;
                LDA #1
                STA TALKANZ
                LDA TALKSPR
                BMI ICON3F
                LDA #FIXPAANZ1-16<
                LDY #FIXPAANZ1-16>
                STA ZPA         ;WIE
                STY ZPA+1       ;GEFRAGT
                LDX TALKMEN
                LDY TALKPERS
                LDA FIXPTLKDT,Y
                STA A
                LDA SPELLCTR
                BEQ ICON3EA
;
                LDA FIXPAANZ1,Y
                AND #7
                STA B
                LDA FIXPAANZ2,Y
                AND #7
                STA C
                LDA FIXPAANZ3,Y
                AND #7
                CMP B
                BCS ICON3ED
                LDA B
ICON3ED         CMP C
                BCS ICON3EC
                LDA C
                JMP ICON3EC
;
ICON3EA         LSR A
                BCC ICON3EB
                LDA ZPA
                CLC
                ADC #16
                STA ZPA
                BCC ICON3EB
                INC ZPA+1
ICON3EB         DEX
                BPL ICON3EA
                LDA (ZPA),Y
                AND #7
ICON3EC         STA TALKANZ
;
ICON3F          LDA AHEADTXT
                LDY AHEADTXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDY TALKPERS
                LDA FIXPQSTL,Y
                TAX
                LDA FIXPQSTH,Y
                TAY
                LDA #%11000001 ;FRAGEN
                STA NMENUFLG   ;AUSGEBEN
                LDA TALKANZ
                JSR NMENU
;
                BPL ICON3FD
                JMP ICON3D
ICON3FD         LDY TALKPERS
                CMP TALKANZ
                BCC ICON3FA
                LDA TALKSPR
                BMI ICON3FC
                JMP ICON3AX
;
ICON3FC         LDA FIXPANSL,Y  ;LEAVE
                TAX            ;HAENDLER
                LDA FIXPANSH,Y
                TAY
                LDA #0
                STA SPELLCTR
                LDA #1
                JMP GUPSTRING
;
ICON3FA         PHA
                LDA #1
                JSR NPRINT
                LDA FIXPANSL,Y
                TAX
                LDA FIXPANSH,Y
                TAY
                PLA
                JSR GUPSTRING
                LDA TALKSPR
                BPL ICON3FB
                JMP SHOPEXE
;
ICON3FB         JSR WAITBUTTN
                JMP ICON3F
;
NOTALKPR        LDX NOTALKTXT
                LDY NOTALKTXT+1
                JMP GUPSTRING
;
;---
;
ICON4           LDX ICON4TXT
                LDY ICON4TXT+1
                LDA #%00000001
                STA NMENUFLG
                LDA #4
                JSR NMENU
                CMP #4
                BCC ICON4A
ICON4X          RTS
;
ICON4A          STA TALKMEN
                CMP #2
                BCS ICON4C
                LDX ICON4TXT
                LDY ICON4TXT+1
                JSR GETSTRING
                STX NMENUHPTR
                STY NMENUHPTR+1
                LDY TALKMEN
                LDA #WAREN<
                CLC
                ADC EQUIPLIST,Y
                LDX #WAREN>
                STA NMENUWPTR
                STX NMENUWPTR+1
                LDA EQUIPLIST+1,Y
                SEC
                SBC EQUIPLIST,Y
                STA TALKPERS
                LDA EQUIPLIST,Y
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GETSTRING
                LDA #%10000100
                STA NMENUFLG
                LDA TALKPERS
                JSR NMENU
                CMP TALKPERS
                BCS ICON4X
;
                LDY TALKMEN
                STA MOMWEAPON,Y
                BNE ICON4B
                JMP SETWPNSHP
ICON4B          JMP SETARMSHP
;
ICON4C          LDA #1
                JSR NORMTEXT
                LDA #1
                JSR NPRINT
                JSR WAITSTICK
                BEQ ICON4CA
                RTS
ICON4CA         LDA TALKMEN
                CMP #2
                BNE ICON4D
                LDX MOMWEAPON
                CPX #16
                BCS ICON4CX
                LDA #0
                STA WAREN,X
                LDA #19
                STA MOMWEAPON
                JSR SETWPNSHP
ICON4CX         RTS
ICON4D          LDX MOMARMOR
                CPX #8
                BCS ICON4CX
                LDA #0
                STA WAREN+16,X
                LDA #9
                STA MOMARMOR
                JMP SETARMSHP
;
;---------------------------------
;
ICON5           LDA #1
                LDX ICON5TXT
                LDY ICON5TXT+1
                JSR GETSTRING
                STX NMENUHPTR
                STY NMENUHPTR+1
                LDX ICON5TXT
                LDY ICON5TXT+1
                LDA #2
                JSR GETSTRING
                LDA #%10000001
                STA NMENUFLG
                LDA #4
                JSR NMENU
                CMP #4
                BCS ICON5X
                ASL
                TAX
                LDA ICON5DAT,X
                LDY ICON5DAT+1,X
                STA ICON5JMP+1
                STY ICON5JMP+2
ICON5JMP        JSR ICON5R0
ICON5X          RTS
;
ICON5DAT        DAT ICON5R0,ICON5R1,ICON5R2,ICON5R3
;
ICON5R0         LDX ICON5TXT
                LDY ICON5TXT+1
                JSR PRSTRING
                LDX GOLD
                LDY GOLD+1
                CLC
                JSR BYTEASC
                LDA #11
                JMP NORMTEXT
;
ICON5R1         LDA #16
                JSR NORMTEXT
                LDX AGE
                LDY #0
                CLC
                JSR BYTEASC
                LDA #17
                JSR NORMTEXT
                LDX LEVELTXT
                LDY LEVELTXT+1
                LDA LEVEL
                JSR GUPSTRING
                LDA SLAVE
                BEQ ICON5R1A
                LDA #18
                JSR NORMTEXT
                LDX SLAVE
                LDY #0
                CLC
                JSR BYTEASC
ICON5R1A        LDA #9
                JSR NORMTEXT
                LDX MOMWEAPON
                LDA DAMAGECTR,X
                CLC
                ADC #12
                JSR NORMTEXT
                LDA #10
                JSR NORMTEXT
                LDX MOMARMOR
                LDA DAMAGECTR+16,X
                CLC
                ADC #12
                JMP NORMTEXT
;
ICON5R2         LDA #0
                STA FOUNDVAR
                LDA HUNGERCTR
                BMI ICON5R2F
                BNE ICON5R2A
ICON5R2F        JSR ICON5R2PR
                LDA #3
                JSR STATPRINT
ICON5R2A        LDA SLEEPCTR
                BPL ICON5R2B
                JSR ICON5R2PR
                LDA #1
                JSR STATPRINT
ICON5R2B        LDA CURSES
                BEQ ICON5R2C
                JSR ICON5R2PR
                LDA #7
                JSR STATPRINT
ICON5R2C        LDA SICKPTR
                BEQ ICON5R2D
                JSR ICON5R2PR
                LDA #5
                JMP STATPRINT
ICON5R2D        LDA RESISTCTR
                CMP #10
                BCS ICON5R2E
                JSR ICON5R2PR
                LDA #1
                BNE ICON5R2G
ICON5R2E        LDA FOUNDVAR
                BNE ICON5R2X
                LDA #2
ICON5R2G        JSR ICN5R2PRA
ICON5R2X        RTS
;
ICON5R2PR       LDA FOUNDVAR
                BEQ ICN5R2PRX
                LDA #0
ICN5R2PRA       LDX ICN5R2TXT
                LDY ICN5R2TXT+1
                JSR GUPSTRING
ICN5R2PRX       INC FOUNDVAR
                RTS
;
ICON5R3         LDA #5
                LDX ICON5TXT
                LDY ICON5TXT+1
                JSR GETSTRING
                STX NMENUHPTR
                STY NMENUHPTR+1
                LDA #TOOLS<
                LDX #TOOLS>
                STA NMENUWPTR
                STX NMENUWPTR+1
                STA NMENUNPTR
                STX NMENUNPTR+1
                LDA #43
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GETSTRING
                LDA #%10011100
                STA NMENUFLG
                LDA #6
                JMP NLIST
;
;---------------------------------
;
ICON6           DEC INCENSE
                LDA #MEDISHP
                STA V1+27
                LDA MAPFLG
                BEQ ICON6B
                JSR NEARSPR
                TXA
                BNE ICON6A
                JMP ICON6PR
ICON6A          STA TALKSPR
                LDA SMTYP,X
                AND #31
                CMP #BUDDHA
                BEQ ICON6AA
ICON6AB         LDA #0
                JMP ICON6PR
ICON6AA         JMP ICON3IN
;
;
ICON6B          JSR ICON6C
                BCC ICON6BIN
                RTS
ICON6BIN        JSR SEARCHEXE
                CMP #2
                BNE ICON6AB
ICON6BA         STX FOUNDVAR
                LDA MOUNTAINS
                AND ZWEIERPOT,X
                BNE ICON6BXB
                TXA
                ASL
                ASL
                TAX
                LDY #0
ICON6BB         LDA ICON6BDAT,X
                CMP TAG,Y
                BNE ICON6BXA
                INX
                INY
                CPY #4
                BCC ICON6BB
;
                LDX FOUNDVAR
                LDA MOUNTAINS
                ORA ZWEIERPOT,X
                STA MOUNTAINS
                LDA #2
                DAT $2C
ICON6BXA        LDA #1
                DAT $2C
ICON6BXB        LDA #3
;
ICON6PR         LDX ICON6TXT
                LDY ICON6TXT+1
                JMP GUPSTRING
;
;MONAT UND TAG MINUS 1
ICON6BDAT       DAT 23,11,560
                DAT 6,6,777
                DAT 7,3,635
                DAT 24,4,538
                DAT 0,0,512
                DAT 30,11,682
;
;
ICON6C          LDA ENDFLG
                BEQ ICON6CA
                JSR ICON6BXB
                SEC
                RTS
ICON6CA         LDA ARTEFAKTS+1
                AND #%00000010
                BEQ ICON6CX
                LDA MOUNTAINS
                AND #63
                CMP #63
                BNE ICON6CX
                JSR MAPPOS
                LDX #3
ICON6CB         LDA PLRPOSX,X
                CMP I6CEXEDAT,X
                BNE ICON6CX
                DEX
                BPL ICON6CB
                JSR ICON6CEXE
                SEC
                RTS
ICON6CX         CLC
                RTS
;
;
ICON6CEXE       LDA #1
                LDX ENDTXT
                LDY ENDTXT+1
                JSR GUPSTRING
                JSR WAITSTICK
                LDA #1
                STA ENDFLG
                JSR GETMAP
                JMP MAPONSCR
;
I6CEXEDAT       DAT 584,1014
;
;---------------------------------
;
ICON7           LDX ICON7TXT
                LDY ICON7TXT+1
                LDA #%00000001
                STA NMENUFLG
;
                LDA CHEATCTR
                CMP #3
                BNE ICON7B
                LDA #9
                DAT $2C
ICON7B          LDA #3
;
                JSR NMENU
;
                LDX CHEATCTR
                CPX #3
                BNE ICON7C
                CMP #9
                BCC ICON7A
ICON7C          CMP #3
                BCC ICON7A
                RTS
;
ICON7A          CMP #2
                BEQ PAUSEGAME
                CMP #1
                BEQ QUITGAME
;
                CMP #3
                BCS CHEATS
;
                JMP SAVEGAME
;
;
QUITGAME        JSR WOLLEN
                BEQ QGAMEEXE
                LDA #0
                JMP NPRINT
;
QGAMEEXE        LDA #255
                STA NTRACK
                JSR NTALK
                SEI
                LDA #$37
                STA 1
                JMP 64738
;
;
PAUSEGAME       LDX #0
                STX ENEMYFLG
                DEX
                STX ZSANIFLG
                LDA CIA2+11
                LDX CIA2+8
                STA CIA2+11
                LDX PAUSETXT
                LDY PAUSETXT+1
                JSR PRSTRING
                JSR WAITSTICK
                LDA #0
                STA ZSANIFLG
                STA CIA2+8
                INC ENEMYFLG
                JMP NPRINT
;
;
;
;
CHEATS          SBC #3
                ASL
                TAX
                LDA CHEATDAT,X
                STA ZPA
                LDA CHEATDAT+1,X
                STA ZPA+1
                JMP (ZPA)
;
CHEATDAT        DAT CHEAT0,CHEAT1,CHEAT2,CHEAT3,CHEAT4,CHEAT5
;
CHEAT0          LDA SHADEFL
                EOR #128
                STA SHADEFL
                JMP MAPONSCR
;
CHEAT1          LDX #CHEAT1DTC<
                LDY #CHEAT1DTC>
                LDA #%00000001
                STA NMENUFLG
                LDA #2
                JSR NMENU
                BEQ CHEAT1CD
                CMP #1
                BEQ CHEAT1CA
                RTS
;
CHEAT1CD        LDX #CHEAT1DTD<
                LDY #CHEAT1DTD>
                JSR PRSTRING
                LDA #11
                LDX #39<
                LDY #39>
                JSR NINPUT
                STX CITYNR
                LDX #CHEAT1DTE<
                LDY #CHEAT1DTE>
                LDA #%00000001
                STA NMENUFLG
                LDA #2
                JSR NMENU
                BEQ CHEAT1CE
                LDA MAPFLG
                BNE CHEAT1CE
                LDA CITYNR
                ASL
                ASL
                TAX
                LDY #0
CHEAT1CB        LDA CPOSRAM,X
                STA PLRPOSX,Y
                INX
                INY
                CPY #4
                BCC CHEAT1CB
                JMP CHEAT1CC
;
CHEAT1CE        LDX CITYNR
                JMP CITYLOAD
;
CHEAT1CA        LDX #CHEAT1DTA<
                LDY #CHEAT1DTA>
                JSR PRSTRING
                LDA #15
                LDX #639<
                LDY #639>
                JSR NINPUT
                STX PLRPOSX
                STY PLRPOSX+1
                LDX #CHEAT1DTB<
                LDY #CHEAT1DTB>
                JSR PRSTRING
                LDA #15
                LDX #1023<
                LDY #1023>
                JSR NINPUT
                STX PLRPOSY
                STY PLRPOSY+1
CHEAT1CC        LDA ENEMYFLG
                PHA
                JSR ESTOP
                JSR GETMAP
                PLA
                STA ENEMYFLG
                JMP MAPONSCR
;
CHEAT1DTA       DAT 78,78,151
CHEAT1DTB       DAT 78,150
CHEAT1DTC       DAT 28,27,14,11,155
                DAT 23,150
CHEAT1DTD       DAT 79,1,29,239
CHEAT1DTE       DAT 141
                DAT 1 141
;
CHEAT2          JSR MAPPOS
                LDX #CHEAT1DTA<
                LDY #CHEAT1DTA>
                JSR PRSTRING
                LDA #15
                STA NPSPALTE
                LDX PLRPOSX
                LDY PLRPOSX+1
                SEC
                JSR BYTEASC
                LDX #CHEAT1DTB<
                LDY #CHEAT1DTB>
                JSR PRSTRING
                LDA #15
                STA NPSPALTE
                LDX PLRPOSY
                LDY PLRPOSY+1
                SEC
                JMP BYTEASC
;
CHEAT3          LDA PLKOLLFL
                EOR #1
                STA PLKOLLFL
                RTS
;
CHEAT4          LDA ENEMYFLG
                BEQ CHEAT4A
                JMP ESTOP
CHEAT4A         LDA #1
                STA ENEMYFLG
                RTS
;
;
CHEAT5          LDX #CHEAT5DTA<
                LDY #CHEAT5DTA>
                JSR PRSTRING
                LDX #255
                LDY #255
                LDA #9
                JSR NINPUT
                STX ZPD
                STY ZPD+1
                LDX #CHEAT5DTB<
                LDY #CHEAT5DTB>
                JSR PRSTRING
                LDX #255
                LDY #0
                LDA #9
                JSR NINPUT
                TXA
                LDY #0
                STA (ZPD),Y
                RTS
;
;
CHEAT5DTA       DAT 79,142
CHEAT5DTB       DAT 78,152
;
;
;
;---
;
ICON8           LDA ICON8TXT
                LDY ICON8TXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDA SPELLS
                LDY SPELLS+1
                STA NMENUWPTR
                STY NMENUWPTR+1
                LDX SPELLIST
                LDY SPELLIST+1
                LDA #%10000010
                STA NMENUFLG
                LDA #10
                JSR NMENU
                CMP #10
                BCS ICON8X
;
                STA MOMSPELL
                JSR SPELLCOPY
                LDA #1
                LDX ICON8TXT
                LDY ICON8TXT+1
                JSR GUPSTRING
                LDA MOMSPELL
                LDX SPELLIST
                LDY SPELLIST+1
                JSR GUPSTRING
                LDA #2
                LDX ICON8TXT
                LDY ICON8TXT+1
                JSR GUPSTRING
ICON8X          RTS
;
;---
;
ICON9           LDX MOMSPELL
                BMI ICON8X
                LDA ICON9DAT,X
                BMI ICON9A
                LDX #4
                SEC
                JSR CALCABI
                BCC ICON9A
ICON9IN         LDX ICON9TXT
                LDY ICON9TXT+1
                JMP PRSTRING
ICON9A          LDA MOMSPELL
                ASL
                TAY
                LDA ICON9JDAT,Y
                STA ICON9JMP+1
                LDA ICON9JDAT+1,Y
                STA ICON9JMP+2
                CPY #4
                BEQ ICON9B
                CPY #2
                BEQ ICON9B
                LDA #5
                JSR SETVOICE1
ICON9B          LDA STYP
                BPL ICON9B
ICON9JMP        JMP SPELL0
;
ICON9DAT        DAT 10,255,255,10,5,255,2,15,5,10
;
ICON9JDAT       DAT SPELL0,SPELL1,SPELL2,SPELL3,SPELL4
                DAT SPELL5,SPELL6,SPELL7,SPELL8,SPELL9
;
;
SPELL0          LDA MAPFLG     ;CHARM
                BNE SPELL0A
                JMP NORMTEXT
SPELL0A         DEC CHARMFLG
                DEC SPELLCTR
                JMP ICON3
;
;
SPELL1          LDX TIMETXT    ;TIME
                LDY TIMETXT+1
                JSR PRSTRING
                LDX MOMWIT
                LDY #0
                LDA #8
                JSR NINPUT
                TXA
                BEQ SPELL1X
                CLC
                ADC STUNDE
                STA STUNDE
                LDX #4
                SEC
                JSR CALCABI
                DEC SPELLCTR+1
                LDA #5
                JMP SETVOICE1
                LDA #3
                JMP TIMESETPR
SPELL1X         RTS
;
;
SPELL2          LDA SPELL2TXT  ;CHARGE
                LDY SPELL2TXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDA ARTEFAKTS
                LDY ARTEFAKTS+1
                STA NMENUWPTR
                STA NMENUWPTR+1
                LDA #%10000010
                STA NMENUFLG
                LDX ARTEFLIST
                LDY ARTEFLIST+1
                LDA #4
                JSR NMENU
                CMP #4
                BCS SPELL2X
                PHA
                TAX
                LDA SPELL2DAT,X
                LDX #4
                SEC
                JSR CALCABI
                PLA
                TAX
                BCC SPELL2A
                JMP ICON9IN
SPELL2A         LDA ARTEFCTR,X
                CMP #5
                BCS SPELL2X
                INC ARTEFCTR,X
SPELL2X         LDA #5
                JMP SETVOICE1
;
SPELL2DAT       DAT 10,30,4,10
;
;
SPELL3          DEC SPELLCTR+3 ;SHIELD
                LDA V2
                ORA #8
                STA V2
SPELL3X         LDA #0
                STA MINUTE
                RTS
;
;
SPELL4          LDX #0     ;HEAL
SPELL4A         LDA RANDOM
                AND #7
                ADC #4
                JSR CALCABI
                INX
                CPX #4
                BCC SPELL4A
                RTS
;
;
SPELL5          JSR RIGHTPOS   ;PASS
                BCC SPELL5B
SPELL5C         LDA #0
                JMP NORMTEXT
SPELL5B         LDX PLRDIR
                JSR PLPOSIT
                LDY #0
                LDA (ZPA),Y
                AND #63
                PHA
                TAX
                LDA ZSCASTDAT,X
                LDX #4
                SEC
                JSR CALCABI
                PLA
                BCC SPELL5A
                LDX ICON9TXT
                LDY ICON9TXT+1
                JMP PRSTRING
SPELL5A         STA FREECHR
                LDA #4
                STA FREECTR
                RTS
;
;
SPELL6          LDA ATTACKFLG  ;TURN
                ORA MAPFLG
                BNE SPELL5C
                LDX #3
SPELL6A         LDA SMTYP,X
                EOR #64
                STA SMTYP,X
                DEX
                BNE SPELL6A
SPELL6X         RTS
;
;
SPELL7          LDA MAPFLG   ;M MIRROR
                BNE SPELL5C
                LDA V1+2
                AND #%11101111
                STA V1+2
                LDA V1+1
                AND #%11101111
                STA V1+1
                LDA V1+19
                STA V1+23
                LDA V1+4
                STA V1+12
                LDA V1+3
                STA V1+11
                LDA V1+1
                LSR
                BCC SPELL7A
                LDA V1+1
                ORA #16
                STA V1+1
SPELL7A         LDA V1+27
                STA V1+31
                LDA MAPCX128
                LSR
                STA SMXPOS+4
                LDA MAPCY128
                LSR
                STA SMYPOS+4
                LDA SMCOL
                STA SMCOL+4
                LDA #127
                STA SMTYP+4
                STA SMFIXPERS+4
                LDA #6
                STA SMJOBPTR+4
                LDA #4
                STA MIRRORFLG
                LDA V1
                ORA #16
                STA V1
                JMP SPELL3X
;
;
SPELL8          LDA #1      ;FEAR
                STA FEARFLG
                JMP SPELL3X
;
;
SPELL9          LDA MAPFLG  ;LEAVE
                BEQ SPELL9A
                LDA CITYNR
                CMP #38
                BNE SPELL9B
                LDA #0
SPELL9A         JMP NORMTEXT
;
SPELL9B         LDX SPELL9TXT
                LDY SPELL9TXT+1
                JSR PRSTRING
                LDX #CITYNAME<
                LDY #CITYNAME>
                JSR PRSTRING
SPELL9C         JSR MAPLOAD
                BCS SPELL9C
                RTS
;
;---
;
ICON10          LDA #WASSER
                STA FREECHR
                LDA #255
                STA FREECTR
                RTS
;
;---
;
ICON11          LDA ARTEFCTR+7
                BNE ICON11I
                JMP ICON16PR
ICON11I         DEC ARTEFCTR+7
                LDA #1
                JSR ICN16R3PR
                LDX #0
ICON11A         STX NMENUZEI
;
                LDA #3
                STA A
ICON11B         LDY #15
                LDX #10
                JSR RANDOMIZE
                LDX A
                STA BTESTRDTC,X
                DEC A
                BPL ICON11B
                LDA #0
                STA NMENUANZ
                STA NMENULCTR
                LDX #20
ICON11BA        LDA VRAM3+DPOS,X
                STA VRAM3+DPOS-40,X
                DEX
                BPL ICON11BA
;
ICON11C         LDA NMENULCTR
                STA NPSPALTE
                LDX NMENUANZ
                LDA BTESTRDTC,X
                JSR ICON11PR
ICON11D         LDA #2
                JSR LTIMER
                JSR WAITSTICK
                BEQ ICON11E
                CPX #2
                BCS ICON11D
                JSR ICON11EXE
                JMP ICON11C
;
ICON11E         LDA NPSPALTE
                STA NMENULCTR
                INC NMENUANZ
                LDA NMENUANZ
                CMP #4
                BCC ICON11C
                LDA #0
                STA A
                STA B
                LDX #3
ICON11EA        LDY BTESTRDTC,X
                BEQ ICON11EC
ICON11EB        LDA A
                CLC
                ADC ICON11DTA,X
                STA A
                LDA B
                ADC ICON11DTB,X
                STA B
                DEY
                BNE ICON11EB
ICON11EC        DEX
                BPL ICON11EA
                LDX NMENUZEI
                LDA A
                STA PLRPOSX,X
                LDA B
                STA PLRPOSX+1,X
                INX
                INX
                CPX #2
                BNE ICON11J
                JMP ICON11A
;
ICON11J         LDA PLRPOSX+1
                CMP #640>
                BCC ICON11F
                BNE ICON11H
                LDA PLRPOSX
                CMP #640<
                BCC ICON11F
ICON11H         LDA #0
                STA PLRPOSX+1
ICON11F         LDA PLRPOSY+1
                CMP #1024>
                BCC ICON11G
                LDA #0
                STA PLRPOSY+1
;
ICON11G         JSR WOLLEN
                BNE ICON11X
                LDA #12
                JSR SETVOICE1
                LDA #0
                STA ENEMYFLG
                JSR GETMAP
                JSR ESTOP
                INC ENEMYFLG
                JSR MAPONSCR
ICON11X         LDA #0
                JMP NPRINT
;
ICON11EXE       TXA
                BEQ ICN11EXAD
                LDX NMENUANZ
                DEC BTESTRDTC,X
                BPL ICN11EXEX
                LDA #9
                STA BTESTRDTC,X
ICN11EXEX       RTS
ICN11EXAD       LDX NMENUANZ
                INC BTESTRDTC,X
                LDA BTESTRDTC,X
                CMP #10
                BCC ICN11EXEX
                LDA #0
                STA BTESTRDTC,X
                RTS
;
ICON11PR        LDX ZAHLTXT
                LDY ZAHLTXT+1
ICN11PRIN       JSR GUPSTRING
                LDA NPSPALTE
                PHA
ICON11PRA       LDA NPSPALTE
                CMP #20
                BCS ICON11PRX
                LDA #' '
                JSR NPRINT
                BNE ICON11PRA
ICON11PRX       PLA
                STA NPSPALTE
                RTS
;
ICON11DTA       DAT 1000<,100,10,1
ICON11DTB       DAT 1000>,0,0,0
;
;---
;
ICON12          LDA #24
                STA ENDUPTR
ICON12E         LDA #1
                LDX HUNGERTXT
                LDY HUNGERTXT+1
                JSR GETSTRING
                STX NMENUHPTR
                STY NMENUHPTR+1
                LDA #FOOD<
                LDX #FOOD>
                STA NMENUWPTR
                STX NMENUWPTR+1
                STA NMENUNPTR
                STX NMENUNPTR+1
                LDA #24
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GETSTRING
                LDA #%10010100
                STA NMENUFLG
                LDA #6
                JSR NMENU
                CMP #6
                BCS ICON12X
                STA FOUNDVAR
                LDA #2
                JSR ICON12PR
                LDY FOUNDVAR
                LDX FOOD,Y
                CPX #10
                BCC ICON12G
                LDX #9
ICON12G         LDY #0
                LDA #11
                JSR NINPUT
                TXA
                BEQ ICON12E
                STX A
                LDX FOUNDVAR
                LDA FOOD,X
                SEC
                SBC A
                STA FOOD,X
                LDY A
                LDA ICON12DAT,X
                JSR MULT8BIT
                LDX HUNGERCTR
                BPL ICON12A
                LDX #0
                STX HUNGERCTR
ICON12A         LDX ENDURANCE
                BEQ ICON12F
                ASL
ICON12F         CLC
                ADC HUNGERCTR
                CMP ENDUPTR
                BCC ICON12B
                LDA ENDUPTR
                STA HUNGERCTR
                LDA #0
                JSR NPRINT
                LDA #4
                JMP STATPRINT
;
ICON12B         STA HUNGERCTR
                LDA #0
                JSR ICON12PR
ICON12C         JSR WAITBUTTN
                JMP ICON12E
ICON12X         RTS
;
ICON12PR        LDX HUNGERTXT
                LDY HUNGERTXT+1
                JMP GUPSTRING
;
ICON12DAT       DAT 1,2,4,6,8,12
;
;---
;
ICON13          INC INFRAFLG
                LDA MCA
                PHA
                LDA MCB
                PHA
                LDX #7
ICON13A         LDA #0
                STA V1+19,X
                DEX
                BPL ICON13A
                STA SMCOL
                STA MCA
                LDA #2
                STA MCB
                LDA #3
                JSR LTIMER
                JSR WAITSTICK
                PLA
                STA MCB
                PLA
                STA MCA
                LDA #0
                STA INFRAFLG
                LDA SHAPE
                BEQ ICON13B
                LDA #9
                STA V1+19
                RTS
ICON13B         JMP SETARMSHP
;
;
;---
;
ICON14          JSR RIGHTPOS
                BCC ICON14B
                LDA #0
                JMP NORMTEXT
ICON14B         JSR RAMPOS
                LDY #0
                LDA (ZPA),Y
                AND #63
                CMP #GOLDSACK
                BEQ ICON14A
                LDA #0
                JMP ICON14PR
;
ICON14A         LDA #4
                JSR SETVOICE1
                LDA #GOLDSWZ
                STA (ZPA),Y
                JSR MAPONSCR
                LDA #1
                JSR ICON14PR
                LDA RANDOM
                AND #63
                ADC #10
                PHA
                LDX #0
                JSR GOLDZU
                PLA
                TAX
                LDY #0
                CLC
                JSR BYTEASC
                LDA #11
                JMP NORMTEXT
;
ICON14PR        LDX ICON14TXT
                LDY ICON14TXT+1
                JMP GUPSTRING
;
;---
;
ICON15          LDA #0      ;TIME
                JSR ICON15A
                LDX STUNDE
                LDY #0
                CLC
                JSR BYTEASC
                LDA #1
                JSR ICON15A
                LDA MONAT
                LDX ICN15BTXT
                LDY ICN15BTXT+1
                JSR GUPSTRING
                LDA #1
                JSR NPRINT
                LDA #2
                JSR ICON15A
                LDX TAG
                INX
                LDY #0
                CLC
                JSR BYTEASC
                LDA #3
                JSR ICON15A
                LDX JAHR
                LDY JAHR+1
                CLC
                JMP BYTEASC
;
ICON15A         LDX ICN15ATXT
                LDY ICN15ATXT+1
                JSR GUPSTRING
                RTS
;
;---
;
ICON16          LDA ICON16TXT
                LDY ICON16TXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDA ARTEFAKTS
                LDY ARTEFAKTS+1
                STA NMENUWPTR
                STA NMENUWPTR+1
                LDA #%10000010
                STA NMENUFLG
                LDX ARTEFLIST
                LDY ARTEFLIST+1
                LDA #4
                JSR NMENU
                CMP #4
                BCS ICON16X
                TAX
                ASL
                TAY
                LDA ARTEFCTR,X
                BEQ ICON16PR
                DEC ARTEFCTR,X
                LDA ICON16DAT,Y
                STA ICON16JMP+1
                LDA ICON16DAT+1,Y
                STA ICON16JMP+2
ICON16JMP       JSR ICON16R0
ICON16X         RTS
;
ICON16PR        LDX ICON16TXT
                LDY ICON16TXT+1
                LDA #1
                JMP GUPSTRING
;
ICON16DAT       DAT ICON16R0,ICON16R1,ICON16R2,ICON16R3
;
ICON16R0        LDA #255
                STA SHADEFL
                JSR MAPONSCR
                JSR WAITSTICK
                INC SHADEFL
                JSR MAPONSCR
ICON16R0X       RTS
;
ICON16R1        LDA #11
                JSR SETVOICE1
                JSR ESTOP
                INC ENEMYFLG
                RTS
;
;
ICON16R2        LDA #13
                JSR SETVOICE1
                LDA NEXTVRAM
                CMP #SHOPRAM>
                BEQ ICON16R2A
                JSR MAPONSCR
ICON16R2A       LDA MAPFLG
                BEQ ICON16R2D
                LDA #4
                JMP ICN16R2PR
;
ICON16R2D       LDA #5
                JSR ICN16R2PR
                JSR MAPPOS
                LDX #0
                LDY #0
ICON16R2E       LDA #255
                STA KRAMP,Y
                STA KRAMP+1,Y
                LDA PLRPOSX
                SEC
                SBC CPOSRAM,X
                STA KRAMX,Y
                LDA PLRPOSX+1
                SBC CPOSRAM+1,X
                BCC ICON16R2F
                STA KRAMX+1,Y
                BNE ICN16R2FB
                LDA KRAMX,Y
                BEQ ICN16R2FA
ICN16R2FB       LDA #3
                STA KRAMP,Y
                BNE ICN16R2FA
ICON16R2F       EOR #255
                PHA
                LDA #2
                STA KRAMP,Y
                LDA KRAMX,Y
                EOR #255
                CLC
                ADC #1
                STA KRAMX,Y
                PLA
                ADC #0
                STA KRAMX+1,Y
;
ICN16R2FA       LDA PLRPOSY
                SEC
                SBC CPOSRAM+2,X
                STA KRAMY,Y
                LDA PLRPOSY+1
                SBC CPOSRAM+3,X
                BCC ICON16R2G
                STA KRAMY+1,Y
                BNE ICN16R2GB
                LDA KRAMY,Y
                BEQ ICN16R2GA
ICN16R2GB       LDA #0
                STA KRAMP+1,Y
                BEQ ICN16R2GA
ICON16R2G       EOR #255
                PHA
                LDA #1
                STA KRAMP+1,Y
                LDA KRAMY,Y
                EOR #255
                CLC
                ADC #1
                STA KRAMY,Y
                PLA
                ADC #0
                STA KRAMY+1,Y
ICN16R2GA       LDA KRAMX,Y
                CLC
                ADC KRAMY,Y
                STA KRAMX,Y
                LDA KRAMX+1,Y
                ADC KRAMY+1,Y
                STA KRAMX+1,Y
                INX
                INX
                INX
                INX
                INY
                INY
                CPY #80
                BCS ICON16R2K
                JMP ICON16R2E
;
ICON16R2K       LDX #255
                STX A
                STX B
                INX
ICON16R2H       LDA KRAMX+1,X
                CMP B
                BCC ICON16R2J
                BNE ICON16R2I
                LDA KRAMX,X
                CMP A
                BCS ICON16R2I
ICON16R2J       LDA KRAMX,X
                STA A
                LDA KRAMX+1,X
                STA B
                STX C
ICON16R2I       INX
                INX
                CPX #80
                BCC ICON16R2H
;
                LDY C
                LDA KRAMP,Y
                PHA
                LDA KRAMP+1,Y
                BMI ICON16R2L
                JSR ICN16R2PR
ICON16R2L       PLA
                BMI ICON16R2X
                JSR ICN16R2PR
ICON16R2X       RTS
;
ICN16R2PR       LDX I16R2TXT
                LDY I16R2TXT+1
                JMP GUPSTRING
;
;
ICON16R3        LDA #0
                JSR ICN16R3PR
                LDA MAPFLG
                BEQ ICON16R3A
                LDA #6
                JSR STATPRINT
                LDX #CITYNAME<
                LDY #CITYNAME>
                JMP PRSTRING
ICON16R3A       LDA #1
                JSR NPRINT
                JSR MAPPOS
                LDX PLRPOSX
                LDY PLRPOSX+1
                JSR BYTEWORT
                LDA #1
                JSR NPRINT
                LDX PLRPOSY
                LDY PLRPOSY+1
                JMP BYTEWORT
;
ICN16R3PR       LDX TELEPTXT
                LDY TELEPTXT+1
                JMP GUPSTRING
;
;---
;
ICON17          LDA #0
                JSR ICON17PR
                JSR SEARCHEXE
                STX FOUNDVAR
                CMP #3
                BEQ ICON17A
                CMP #4
                BEQ ICON17B
                CMP #8
                BNE ICON17Y
                JMP ICON17C
ICON17Y         CMP #9
                BNE ICON17X
                JMP ICON17D
ICON17X         LDA #1
                JMP ICON17PR
;
ICON17A         CPX #4
                BNE ICON17AC
                JMP TIMESET
ICON17AC        LDA ARTEFAKTS
                LDY ARTEFAKTS+1
                JSR ICON17EX
                BCC ICON17AB
                LDY FOUNDVAR
                CPY #9
                BCC ICON17X
ICON17AB        ORA ARTEFAKTS
                STA ARTEFAKTS
                LDA A
                ORA ARTEFAKTS+1
                STA ARTEFAKTS+1
                LDA #2
                JSR ICON17PR
                LDA FOUNDVAR
                LDX ARTEFLIST
                LDY ARTEFLIST+1
                JSR GUPSTRING
                LDA FOUNDVAR
                CMP #9
                BEQ ICON17AA
                RTS
ICON17AA        INC FOUNDVAR
                BNE ICON17BIN
;
ICON17B         LDA ARTEFAKTS+1
                LSR
                BCC ICON17BA
                LDA SPELLS
                LDY SPELLS+1
                JSR ICON17EX
                BCS ICON17X
                ORA SPELLS
                STA SPELLS
                LDA A
                ORA SPELLS+1
                STA SPELLS+1
                LDA #3
                JSR ICON17PR
                LDA FOUNDVAR
                LDX SPELLIST
                LDY SPELLIST+1
                JSR GUPSTRING
ICON17BIN       LDX FOUNDVAR
                LDA ICON17DTA,X
                STA NTRACK
                LDA ICON17DTB,X
                STA NSECTOR
                LDA #1
                LDY NEXTVRAM
                LDX #0
                JSR NLOAD
                LDA FSPELLTXT
                LDY FSPELLTXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDA #%10001001
                STA NMENUFLG
                LDA #12
                LDX #0
                LDY NEXTVRAM
                JSR NMENU
                JSR MAPONSCR
                LDA FOUNDVAR
                CMP #10
                BEQ ICON17BX
                LDA #1
                DAT $2C
ICON17BA        LDA #2
                LDX FSPELLTXT
                LDY FSPELLTXT+1
                JSR GUPSTRING
ICON17BX        RTS
;
ICON17C         LDA #4
                JSR ICON17PR
                LDX #CITYNAME<
                LDY #CITYNAME>
                JSR PRSTRING
                JSR WAITBUTTN
                SEI
                LDA #PSEUDOIRQ<
                LDY #PSEUDOIRQ>
                STA $FFFE
                STY $FFFF
                CLI
                LDA #%00001111
                STA V+17
;
                LDA #0
                LDY #ZSRAM1>+4
                LDX #VRAM2>
                STA ZPA
                STY ZPA+1
                STA ZPB
                STX ZPB+1
                LDX #4
                JSR PCOPY
;
                LDX #3
ICON17CF        LDA ICON17CDT,X
                STA A,X
                DEX
                BPL ICON17CF
;
                LDA ZSKOLDAT+61
                AND #15
                STA ZSKOLDAT+61
                LDA CSCANPTR
                AND #3
                TAX
                CLC
                ROR
                ROR
                ROR
                ORA ZSKOLDAT+61
                STA ZSKOLDAT+61
                LDA CSCANPTR
                LSR
                LSR
                LSR
                LSR
                STA A,X
                LDA D
                ORA #8
                STA D
;
                JSR ICON17CEX
                JSR WAITBUTTN
                LDA #%00001111
                STA V+17
;
                LDA #35
                LDY #8
                STA NTRACK
                STY NSECTOR
                LDX #ZSRAM1<
                LDY #ZSRAM1>
                LDA #4
                JSR NLOAD
                LDA #0
                LDY #VRAM2>
                LDX #ZSRAM1>+4
                STA ZPA
                STY ZPA+1
                STA ZPB
                STX ZPB+1
                LDX #4
                JSR PCOPY
                LDA #VRAM1<
                LDY #VRAM1>
                STA ZPA
                STY ZPA+1
                LDA #0
                LDX #8
                JSR PFILL
;
                JSR SHOPPIC2
                JSR MAPONSCR
                JSR IRQINIT
                CLI
                RTS
;
ICON17CEX       LDA #0
                STA V+21
                LDA CIA2
                AND #252
                STA CIA2
                LDA #%00000010
                STA V+24
                LDA #%11011000
                STA V+22
                LDA B
                STA V+34
                LDA C
                STA V+35
;
                LDA #CRAM<
                LDY #CRAM>
                STA ZPA
                STY ZPA+1
                LDA A
                LDX #4
                JSR PFILL
                LDA #132
                LDY #VRAM1>
                LDX #CRAM>
                STA ZPA
                STY ZPA+1
                STA ZPB
                STX ZPB+1
                LDA #16
                STA A
                LDX #0
I17CEX1         LDY #0
I17CEX1A        TXA
                STA (ZPA),Y
                LDA D
                STA (ZPB),Y
                INX
                INY
                CPY #16
                BCC I17CEX1A
                LDA ZPA
                CLC
                ADC #40
                STA ZPA
                STA ZPB
                BCC I17CEX1B
                INC ZPA+1
                INC ZPB+1
I17CEX1B        DEC A
                BNE I17CEX1
;
;
                LDA #0
                STA A
                LDA #MAPRAM<
                LDY #MAPRAM>
                STA I17CEXLD+1
                STY I17CEXLD+2
;
I17CLP1         LDA #16
                STA B
                LDA A
                LSR
                LSR
                STA ZPA
                LDY #7
                LDA #0
I17CLP1B        ASL ZPA
                ROL
                DEY
                BNE I17CLP1B
                CLC
                ADC #ZSRAM1>
                STA ZPA+1
                LDA A
                AND #3
                ASL
                CLC
                ADC ZPA
                STA ZPA
;
I17CLP2         LDA #4
                STA C
                LDY #0
                LDA (ZPA),Y
                STA D
;
I17CEXLD        LDA MAPRAM
                AND #63
                TAX
                LDA ZSKOLDAT,X
                ASL
                ROL D
                ASL
                ROL D
                INC I17CEXLD+1
                BNE I17CLP2A
                INC I17CEXLD+2
;
I17CLP2A        DEC C
                BNE I17CEXLD
                LDA D
                STA (ZPA),Y
                INY
                STA (ZPA),Y
                LDA ZPA
                CLC
                ADC #8
                STA ZPA
                DEC B
                BNE I17CLP2
                INC A
                LDA A
                CMP #64
                BCC I17CLP1
                LDA #%00011011
                STA V+17
                RTS
;
ICON17CDT       DAT 0,5,6,1
;
;
;
ICON17D         LDA #5
                JSR ICON17PR
                JSR WAITBUTTN
                JSR MAPPOS
                LDA PLRPOSX
                CMP CBUDDAT
                BNE ICON17DX
                LDA PLRPOSY
                CMP CBUDDAT+1
                BEQ ICON17DA
ICON17DX        LDA #2
                DAT $2C
ICON17DXA       LDA #4
                JMP ICON17DPR
;
ICON17DA        LDA #0
                JSR ICON17DPR
                LDA CBUDDAT+6
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GUPSTRING
                LDA #1
                JSR ICON17DPR
                JSR WAITSTICK
                BEQ ICON17DB
                RTS
;
ICON17DB        LDX CBUDDAT+6
                LDA WAREN,X
                BEQ ICON17DXA
                DEC WAREN,X
                CPX #24
                BCS ICON17DF
                CPX #16
                BCS ICON17DG
                CPX MOMWEAPON
                BNE ICON17DF
                LDA #19
                STA MOMWEAPON
                JSR SETWPNSHP
                JMP ICON17DF
ICON17DG        TXA
                SBC #16
                CMP MOMARMOR
                BNE ICON17DF
                LDA #9
                STA MOMARMOR
                JSR SETARMSHP
ICON17DF        JSR STATUEEXE
                LDA #3
                STA STATUEFLG
                JSR ICON17DPR
                JMP MAPONSCR
;
ICON17DPR       LDX BUDDHATXT
                LDY BUDDHATXT+1
                JMP GUPSTRING
;
;
;
ICON17EX        STY A
ICON17EXA       LSR A
                ROR
                DEX
                BPL ICON17EXA
                BCC ICON17EXB
                RTS
ICON17EXB       LDX FOUNDVAR
                LDA #0
                STA A
                SEC
ICON17EXC       ROL
                ROL A
                DEX
                BPL ICON17EXC
                CLC
                RTS
;
ICON17PR        LDX ICON17TXT
                LDY ICON17TXT+1
                JMP GUPSTRING
;
;
PSEUDOIRQ       PHA
                LDA V+25
                STA V+25
                LDA #1
                STA MAPSWFLG
                PLA
                RTI
;
ICON17DTA       DAT 33,33,33,33,33,33,33,33,34,34,34
ICON17DTB       DAT 9,10,11,12,13,14,15,16,0,1,2
;
;
TIMESET         TXA
                LDX ARTEFLIST
                LDY ARTEFLIST+1
                JSR GUPSTRING
                JSR WAITSTICK
                BEQ TIMESETIN
                RTS
TIMESETIN       LDA #3
                JSR LTIMER
                LDX #3
TIMESTLPA       LDA TAG,X
                STA DOORSTAT,X
                DEX
                BPL TIMESTLPA
                LDA #2
                STA TALKANZ
                LDA JAHR
                SEC
                SBC AGE
                STA TALKSPR
                LDA JAHR+1
                SBC #0
                STA TALKSPR+1
TIMESETA        LDA #1
                JSR NPRINT
                LDA TALKANZ
                JSR TIMESETPR
TIMESETD        LDX TALKANZ
                LDA TIMSETDTA,X
                LDY TIMSETDTB,X
                CPX #1
                BNE TIMESETE
                JSR TSMONTH
                JMP TIMESETF
TIMESETE        TAX
                LDA #8
                JSR NINPUT
TIMESETF        TXA
                LDX TALKANZ
                STA TAG,X
                CPX #2
                BCC TIMESETB
                STY JAHR+1
                JMP TIMESETC
TIMESETB        TAY
                BEQ TIMESETD
                DEC TAG,X
TIMESETC        DEC TALKANZ
                BPL TIMESETA
;
                JSR WOLLEN
                BEQ TIMESETG
                LDX #3
TIMESTLPB       LDA DOORSTAT,X
                STA TAG,X
                DEX
                BPL TIMESTLPB
                LDA #0
                JMP NPRINT
;
TIMESETG        LDA JAHR
                SEC
                SBC TALKSPR
                STA TALKSPR
                LDA JAHR+1
                SBC TALKSPR+1
                STA TALKSPR+1
                BCC TIMESETX
                BNE TIMESETX
                LDA TALKSPR
                CMP #80
                BCS TIMESETX
                STA AGE
                LDA #3
                BNE TIMESETPR
;
TIMESETX        LDA #5
                JMP GAMEEND
;
TIMESETPR       LDX TIMSETTXT
                LDY TIMSETTXT+1
                JMP GUPSTRING
;
TIMSETDTA       DAT 31,12,9999<
TIMSETDTB       DAT 0,0,9999>
;
;
TSMONTH         LDA #0
                STA TALKANZ
TSMONTHIN       JSR MONTHPR
                LDA #1
                JSR LTIMER
TSMONTHA        JSR WAITSTICK
                BEQ TSMONTHX
                CPX #2
                BCS TSMONTHA
                DEX
                BMI TSMONTHB
                INC TALKANZ
                LDA TALKANZ
                CMP #12
                BCC TSMONTHIN
                LDA #1
                STA TALKANZ
TSMONTHB        DEC TALKANZ
                LDA TALKANZ
                BPL TSMONTHIN
                LDA #11
                STA TALKANZ
                BNE TSMONTHIN
;
TSMONTHX        LDX TALKANZ
                INX
                LDA #1
                STA TALKANZ
                RTS
;
MONTHPR         LDA #8
                STA NPSPALTE
                LDA TALKANZ
                LDX ICN15BTXT
                LDY ICN15BTXT+1
                JMP ICN11PRIN
;
;---
;
ICON18          LDA SLEEPCTR
                BMI ICON18A
                CMP #8
                BCC ICON18A
                LDA #2
                JMP STATPRINT
;
ICON18A         JMP ASLEEP
;
;---
;
ICON19          LDX ICON19TXT
                LDY ICON19TXT+1
                JSR PRSTRING
                LDA RANDOM
                STA HIDEFLG
                LDA V1+2
                ORA #1
                STA V1+2
                JSR WAITSTICK
                LDA #0
                STA HIDEFLG
                LDA V1+2
                AND #254
                STA V1+2
                RTS
;
;---
;
ICON20          LDX PLRDIR
                JSR PLPOSIT
                LDA PLRRAM1
                CMP PLRRAM2
                BNE ICON20X
                AND #63
                CMP #SDOOR
                BEQ ICON20A
                CMP #WDOOR
                BNE ICON20X
ICON20A         LDA #10
                JSR SETVOICE1
                LDY #0
                DEC KEY
                LDA SHAPE
                BEQ ICON20B
                LDA #WASSER
                DAT $2C
ICON20B         LDA (ZPA),Y
                AND #%10111111
                STA (ZPA),Y
                JMP MAPONSCR
;
ICON20X         LDA #0
                JMP NORMTEXT
;
;--- ICON NEBENROUTINEN
;
SHOPLOAD        LDY #3
                LDA TALKSPR
                JSR MULT8BIT
                CLC
                ADC #600<
                TAX
                TYA
                ADC #600>
                TAY
                JSR GETTUS
                LDA #3
SHOPLDIN        PHA
                TXA
                PHA
                TYA
                PHA
SHOPLDC         LDA CITYNR
                CMP #20
                BCC SHOPLDB
                LDA #6
                DAT $2C
SHOPLDB         LDA #5
                JSR DISKWAIT
                BCS SHOPLDC
                PLA
                TAY
                PLA
                TAX
                PLA
                STX NTRACK
                STY NSECTOR
                STA NIECDAT
                LDA NEXTVRAM
                CMP #$C0
                BEQ SHOPLOADA
                JSR MAPONSCR
SHOPLOADA       LDX #0
                LDY #SHOPRAM>
                LDA NIECDAT
                JMP NLOAD
;
;---
;
SHOPDEAL        LDX TALKPERS
                LDY TALKSPR
                LDA FIXPSHOP,X
                LSR
                LSR
                LSR
                LSR
                STA TALKANZ
;
                LDA FIXPAANZ3,X
                LSR
                LSR
                LSR
                LSR
                STA TALKMEN
                PHA
                ASL
                ADC #SHOPPRICE<
                STA NMENUNPTR
                LDA #SHOPPRICE>
                STA NMENUNPTR+1
                JSR DEALHEAD
                PLA
                CLC
                ADC EQUIPLIST,Y
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GETSTRING
;
                LDA #%10100001
                STA NMENUFLG
                LDA TALKANZ
                JSR NMENU
;
                CMP TALKANZ
                BCS SHOPDEALA
                ADC TALKMEN
                STA TALKMEN
                LDY TALKSPR
                ADC EQUIPLIST,Y
                STA GEKAUFT
                LDA TALKMEN
                CLC
                RTS
SHOPDEALA       LDA #1
                LDX #SHOPTEXT<
                LDY #SHOPTEXT>
                JSR GUPSTRING
                JSR SHOPPICOF
                SEC
                RTS
;
;---
;
SHOPDEAL1       LDA KAUFANZ
                STA F
                LDX GEKAUFT
                LDA WAREN,X
                CMP #255
                BEQ SHOPDL1Y
SHOPDL1A        LDA TALKMEN
                ASL
                TAY
                LDA SHOPPRICE,Y
                TAX
                LDA SHOPPRICE+1,Y
                JSR GOLDAB
                BCS SHOPDL1B
                LDA F
                CMP KAUFANZ
                BEQ SHOPDL1X
                BNE SHOPDL1Z
SHOPDL1B        LDX GEKAUFT
                INC WAREN,X
                BNE SHOPDL1C
                DEC WAREN,X
                BNE SHOPDL1Y
SHOPDL1C        DEC F
                BNE SHOPDL1A
;
SHOPDL1Z        LDX #SHOPTEXT< ;HAT GEK.
                LDY #SHOPTEXT>
                JSR PRSTRING
                LDA GEKAUFT
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GUPSTRING
                JSR WAITBUTTN
                CLC
                RTS
;
SHOPDL1Y        LDX SHOPDLTXT   ;255
                LDY SHOPDLTXT+1 ;WAREN
                JSR PRSTRING
                JSR WAITBUTTN
                CLC
                RTS
;
SHOPDL1X        LDX #SHOPTEXT< ;KEIN
                LDY #SHOPTEXT> ;GELD
                LDA #2
                JSR GUPSTRING
                JSR WAITBUTTN
                SEC
                RTS
;
;---
;
SHOPEXE         LDY TALKPERS
                LDA FIXPSHOP,Y
                AND #15
                STA TALKSPR
                ASL
                TAY
                LDA SHOPEXEDT,Y
                STA SHOPEXEA+1
                LDA SHOPEXEDT+1,Y
                STA SHOPEXEA+2
                LDA #1
                STA KAUFANZ
SHOPEXEA        JMP SHOP0
;
SHOPEXEDT       DAT SHOP0,SHOP1,SHOP2,SHOP3,SHOP4,SHOP5,SHOP6,SHOP7
                DAT SHOP8,SHOP9,SHOP10,SHOP11,SHOP12,SHOP13,SHOP14,SHOP15
;
;
SHOP0           LDA #0   ;WEAPONS
                LDY #16
SHOP0IN         STA SHOP0PTR
                STY SHOP0CTR
                JSR SHOPLOAD
                JSR SHOPPICON
SHOP0A          JSR SHOPDEAL
                BCS SHOP0X
                LDX GEKAUFT
                LDA WAREN,X
                BNE SHOP0PR1
                LDX SHOP0PTR
                LDY SHOP0CTR
                LDA #0
                STA A
SHOP0B          LDA WAREN,X
                CLC
                ADC A
                STA A
                BCS SHOP0PR0
                INX
                DEY
                BNE SHOP0B
                TAX
                BEQ SHOP0C
                CPX SLAVE
                BCC SHOP0C
                BNE SHOP0PR0
SHOP0C          JSR SHOPDEAL1
                BCS SHOP0A
                LDY GEKAUFT
                LDA #1
                STA WAREN,Y
                LDA #0
                STA DAMAGECTR,Y
                JMP SHOP0A
SHOP0X          RTS
;
SHOP0PR0        LDA #0
                DAT $2C
SHOP0PR1        LDA #1
                LDX SHOP0TXT
                LDY SHOP0TXT+1
                JSR GUPSTRING
                JSR WAITBUTTN
                JMP SHOP0A
;
;
SHOP1           LDA #16  ;ARMOR
                LDY #8
                JMP SHOP0IN
;
;
SHOP2           JSR SHOPLOAD  ;FOOD
                JSR SHOPPICON
SHOP2A          JSR SHOPDEAL
                BCS SHOP2X
                LDA #3
                JSR ICON12PR
                LDA SACK
                BNE SHOP2C
                LDA #20
                DAT $2C
SHOP2C          LDA #50
                LDX #4
SHOP2B          SEC
                SBC FOOD,X
                DEX
                BPL SHOP2B
                PHA
                TAX
                LDY #0
                CLC
                JSR BYTEASC
                LDA #4
                JSR ICON12PR
                LDA #2
                JSR ICON12PR
                PLA
                TAX
                LDY #0
                LDA #11
                JSR NINPUT
                TXA
                BEQ SHOP2A
                STA KAUFANZ
                JSR SHOPDEAL1
                JMP SHOP2A
SHOP2X          RTS
;
;
;
SHOP3           JSR SHOPLOAD  ;SKILL
                JSR SHOPPICON
SHOP3A          JSR SHOPDEAL
                BCS SHOP3X
;
                TAX
                LDA WSKILLS,X
                CMP #3
                BCS SHOP3C
                TXA
                JSR SHOPDEAL1
                BCS SHOP3A
                LDX TALKMEN
                INC WSKILLS,X
                CPX MOMWEAPON
                BNE SHOP3B
                LDA WSKILLS,X
                STA MOMSKILL
                JSR PRSKILL
SHOP3B          JSR LEHRZEIT
                JMP SHOP3A
;
SHOP3C          LDX SHOP3TXT
                LDY SHOP3TXT+1
                JSR PRSTRING
                LDA GEKAUFT
                LDX #EQUIPTEXT<
                LDY #EQUIPTEXT>
                JSR GUPSTRING
                JSR WAITBUTTN
                JMP SHOP3A
SHOP3X          RTS
;
;
;
SHOP4           JSR SHOPLOAD  ;STORE
                JSR SHOPPICON
SHOP4A          JSR SHOPDEAL
                BCS SHOP3X
                TAX
                LDA SHOP4DAT,X
                BEQ SHOP4B
                LDA #5
                JSR ICON12PR
                LDX #99
                LDY #0
                LDA #11
                JSR NINPUT
                TXA
                BEQ SHOP4A
                DAT $2C
SHOP4B          LDA #1
                STA KAUFANZ
                JSR SHOPDEAL1
                JMP SHOP4A
;
SHOP4DAT        DAT 1,1,1,0,0,0,1
;
;
;
SHOP5           JSR SHOPLOAD  ;BATH
                JSR SHOPPICON
SHOP5A          JSR SHOPDEAL
                BCS SHOP5X
                JSR SHOPDEAL1
                BCS SHOP5A
SHOP5B          LDX TALKMEN
                LDA RESISTCTR
                CLC
                ADC SHOP5DATA,X
                CMP RESISTPTR
                BCC SHOP5C
                LDA RESISTPTR
SHOP5C          STA RESISTCTR
                LDA SHOP5DATB,X
                BEQ SHOP5A
                JSR SHOP5IN
                JMP SHOP5A
SHOP5X          RTS
;
SHOP5IN         PHA
                LDA #0
                JSR ICON2PR
                PLA
                TAX
                CLC
                ADC EXPCTR
                STA EXPCTR
                BCC SHOP5D
                INC EXPCTR+1
                BNE SHOP5D
                DEC EXPCTR+1
SHOP5D          LDY #0
                CLC
                JSR BYTEASC
                LDA #1
                JSR ICON2PR
                JSR WAITBUTTN
                RTS
;
SHOP5DATA       DAT 10,20,20,100
SHOP5DATB       DAT 0,0,50,70
;
;
SHOP6           JSR SHOPLOAD  ;REPAIR
                JSR SHOPPICON
SHOP6A          JSR SHOPDEAL
                BCS SHOP6X
                CMP #2
                BEQ SHOP6EX
                JSR SHOPDEAL1
                BCS SHOP6A
                LDA TALKMEN
                BNE SHOP6B
                LDX MOMWEAPON
                LDA #0
                STA DAMAGECTR,X
                BEQ SHOP6A
SHOP6B          LDX MOMARMOR
                LDA #0
                STA DAMAGECTR+16,X
                BEQ SHOP6A
SHOP6X          RTS
;
SHOP6EX         LDA SHIPPOS
                BMI SHOP6EXA
                JSR SHOPDEAL1
                BCS SHOP6A
                LDA #0
                STA SHPDAM
                LDA #10
                STA SHPDAMCTR
                BNE SHOP6A
SHOP6EXA        LDA #1
                LDX SHPDAMTXT
                LDY SHPDAMTXT+1
                JSR GUPSTRING
                JSR WAITBUTTN
                JMP SHOP6A
;
;
SHOP7           JMP SHOP10    ;LIQUIDS
;
;
SHOP8           JSR SHOPLOAD  ;MAGIC
                JSR SHOPPICON
SHOP8A          JSR SHOPDEAL
                BCS SHOP8X
                JSR SHOPDEAL1
                BCS SHOP8A
                LDX TALKMEN
                LDA ZWEIERPOT,X
                EOR #%00001111
                AND CURSES
                STA CURSES
                ASL TALKMEN
                LDX TALKMEN
                LDA SHOP8DAT,X
                LDY SHOP8DAT+1,X
                STA SHOP8B+1
                STY SHOP8B+2
SHOP8B          JSR SHOP8R0
                JSR SHOPPICOF
SHOP8X          RTS
SHOP8DAT        DAT SHOP8R0,SHOP8R1,SHOP8R2,SHOP8R3
;
SHOP8R0         LDA #255
                STA CURSETYP
                RTS
;
SHOP8R1         RTS
;
SHOP8R2         LDX #6
                LDA #$CCA0>
                JMP CURSELOAD
;
SHOP8R3         RTS
;
;
SHOP9           JSR SHOPLOAD  ;STABLES
                JSR SHOPPICON
SHOP9A          JSR SHOPDEAL
                BCS SHOP9X
                JSR SHOPDEAL1
                BCS SHOP9A
                LDA #0
                STA STEEDSTAT
                BEQ SHOP9A
SHOP9X          RTS
;
;
SHOP10          JSR SHOPLOAD  ;SLAVES
                JSR SHOPPICON
SHOP10A         JSR SHOPDEAL
                BCS SHOP10X
                JSR SHOPDEAL1
                JMP SHOP10A
SHOP10X         RTS
;
;
SHOP11          JSR SHOPLOAD  ;SHIP
                JSR SHOPPICON
SHOP11A         JSR SHOPDEAL
                BCS SHOP11X
                JSR SHOPDEAL1
                BCS SHOP11B
                LDA #0
                STA SHIP
                STA SHPDAM
                LDA #10
                STA SHPDAMCTR
                LDX CSHIPPOS
                LDY CSHIPPOS+1
                STX SHIPPOS
                STY SHIPPOS+1
                LDA CITYNR
                STA SHIPPOS+2
                LDA #255
                STA SHIPPOS+3
                JSR CTRTORAM
                LDA #CSHIPCHR
                LDY #0
                STA (ZPA),Y
                TYA
                JSR NPRINT
                LDY TALKPERS
                LDA FIXPANSL,Y
                TAX
                LDA FIXPANSH,Y
                TAY
                LDA #2
                JSR GUPSTRING
SHOP11B         JSR SHOPPICOF
SHOP11X         RTS
;
;
;
SHOP12          JSR SHOPLOAD  ;DOC
                JSR SHOPPICON
SHOP12A         JSR SHOPDEAL
                BCS SHOP12X
                JSR SHOPDEAL1
                BCS SHOP12A
                LDA TALKMEN
                ASL
                TAX
                LDA SHOP12DAT,X
                STA SHOP12JMP+1
                LDA SHOP12DAT+1,X
                STA SHOP12JMP+2
SHOP12JMP       JSR SHOP12R0
                JMP SHOP12A
SHOP12X         RTS
;
SHOP12DAT       DAT SHOP12R0,SHOP12R1,SHOP12R2,SHOP12R3,SHOP12R4
;
SHOP12R0        LDA CURSES
                AND #%00001000
                BEQ SHOP12R0A
                LDA #0
                JSR NORMTEXT
                LDA #7
                JMP STATPRINT
SHOP12R0A       LDA MAXHLH
                STA MOMHLH
                LDA MAXSTR
                STA MOMSTR
                JSR DISPLAY
                LDA MAXHTP
                STA MOMHTP
                LDA #HLH+STR+HTP
                ORA BALKENFLG
                STA BALKENFLG
                JMP DISPLAY
;
SHOP12R1        DEC TEMPSTR
                BNE SHOP12X
                LDA MAXSTR
                STA OLDSTR
                LDA #48
                STA MOMSTR
                STA MAXSTR
                LDA #12
                STA TEMPSTR
                LDA #STR
                ORA BALKENFLG
                STA BALKENFLG
                JMP DISPLAY
;
SHOP12R2        LDA #0
                STA SICKPTR
                JMP SHOP12R0
;
SHOP12R3        LDA AGE
                CMP #20
                BCC SHOP12R3A
                SBC #10
                CMP #20
                BCS SHOP12R3A
                LDA #20
SHOP12R3A       STA AGE
                LDA #16
                JSR NORMTEXT
                LDX AGE
                LDY #0
                CLC
                JSR BYTEASC
                JMP WAITBUTTN
;
SHOP12R4        LDA AGE
                CMP #71
                BCS SHOP12R3A
                ADC #10
                BNE SHOP12R3A
;
;
SHOP13          JSR SHOPLOAD  ;TAVERN
                JSR SHOPPICON
SHOP13A         JSR SHOPDEAL
                BCS SHOP13X
                JSR SHOPDEAL1
                BCS SHOP13A
                LDA TALKMEN
                ASL
                TAX
                LDA SHOP13DAT,X
                STA SHOP13JMP+1
                LDA SHOP13DAT+1,X
                STA SHOP13JMP+2
SHOP13JMP       JSR SHOP13R0
                LDA CTAVPOS
                SEC
                SBC ATTACKSPA
                STA MAPCX128
                LDA CTAVPOS+1
                SEC
                SBC ATTACKZEI
                STA MAPCY128
                JSR SHOPPICOF
                JSR ICON18A
                LDA MAXHTP
                STA MOMHTP
                LDA #HTP
                ORA BALKENFLG
                STA BALKENFLG
SHOP13X         RTS
;
SHOP13DAT       DAT SHOP13R0,SHOP13R1,SHOP13R2,SHOP13R3
;
SHOP13R0        RTS
;
SHOP13R1        LDA RESISTCTR
                CLC
                ADC #10
                CMP RESISTPTR
                BCC SHOP13R0A
                LDA RESISTPTR
SHOP13R0A       STA RESISTCTR
                RTS
;
SHOP13R2        LDA #24
                STA HUNGERCTR
                LDA #0
                JMP ICON12PR
;
SHOP13R3        LDA RANDOM
                BPL SHOP13R3A
                LDX #0
                STX RESISTCTR
                INX
                STX SICKPTR
                LDA #5
                JSR STATPRINT
SHOP13R3A       LDA #250
                JMP SHOP5IN
;
;
SHOP14          LDY TALKPERS  ;RIDDLE
                LDA FIXPAANZ2,Y
                BMI SHOP14IN
                JSR SHOPLOAD
                JSR SHOPPICON
;
SHOP14IN        LDY TALKPERS
                LDA FIXPSHOP,Y
                LSR
                LSR
                LSR
                LSR
                LDX #0
                CMP #8
                BCC SHOP14A
                INX
                AND #7
SHOP14A         TAY
                LDA ZWEIERPOT,Y
                STX NMENUWPTR
                STA NMENUWPTR+1
                AND RIDDLES,X
                BEQ SHOP14B
                JSR SHOPPICOF
                LDA #0
                JMP SHOP14PR
;
SHOP14B         BIT SHOPFLG
                BMI SHOP14G
                LDX #1
                STX SHOPFLG
SHOP14G         LDX #34
                LDA #2
                JSR SHOPLDIN
SHOP14C         LDX #SHOPRAM+16<
                LDY #SHOPRAM+16>
                JSR PRSTRING
                JSR WAITBUTTN
                LDA AHEADTXT
                LDY AHEADTXT+1
                STA NMENUHPTR
                STY NMENUHPTR+1
                LDX #SHOPRAM+128<
                LDY #SHOPRAM+128>
                LDA #%11000001
                STA NMENUFLG
                LDA #4
                JSR NMENU
                BMI SHOP14C
                CMP #4
                BCC SHOP14F
                LDA #3
                JSR SHOP14PR
                JMP SHOPPICOF
;
SHOP14F         TAX
                LDA SHOPRAM,X
                BEQ SHOP14E    ;FALSCH
;
                LDA #1          ;RICHTIG
                JSR SHOP14PR
                LDX #SHOPRAM+128<
                LDY #SHOPRAM+128>
                LDA NMENUCTR
                JSR GUPSTRING
                LDA #1
                JSR NPRINT
                LDX SHOPRAM+4
                CPX #STR
                BNE SHOP14DA
                LDA TEMPSTR
                BEQ SHOP14DA
                LDA #0
                STA TEMPSTR
                LDA OLDSTR
                STA MOMSTR
                STA MAXSTR
SHOP14DA        LDY #12
                LDA MAXABIL,X
                CMP #12
                BCC SHOP14D
                LDY #24
                CMP #24
                BCC SHOP14D
                LDY #36
                CMP #36
                BCC SHOP14D
                LDY #47
SHOP14D         TYA
                STA MAXABIL,X
                STA MOMABIL,X
                LDA ZWEIERPOT,X
                ORA BALKENFLG
                STA BALKENFLG
                LDX NMENUWPTR
                LDA NMENUWPTR+1
                ORA RIDDLES,X
                STA RIDDLES,X
SHOP14X         JMP SHOPPICOF
;
SHOP14E         LDA #2
                JSR SHOP14PR
                LDA CURSES
                AND #15
                CMP #15
                BEQ SHOP14I
SHOP14EA        LDA RANDOM
                AND #3
                TAX
                LDA ZWEIERPOT,X
                AND CURSES
                BNE SHOP14EA
                TXA
                ASL
                TAY
                LDA ZWEIERPOT,X
                ORA CURSES
                STA CURSES
                LDA SHOP14DAT,Y
                STA SHOP14H+1
                LDA SHOP14DAT+1,Y
                STA SHOP14H+2
SHOP14H         JSR SHOP14R0
SHOP14I         JMP SHOPPICOF
;
SHOP14DAT       DAT SHOP14R0,SHOP14R1,SHOP14R2,SHOP14R3
;
SHOP14PR        LDX SHOP14TXT
                LDY SHOP14TXT+1
                JMP GUPSTRING
;
SHOP14R0        LDX LEVEL
                CPX #4
                BCC SHOP14R0A
                LDX #3
SHOP14R0A       LDA SHP14R0DT,X
                STA CURSETYP
                RTS
SHP14R0DT       DAT 18,22,24,27
;
SHOP14R1        RTS
;
SHOP14R2        LDX #0
                LDA #$CCA0>
                JMP CURSELOAD
;
SHOP14R3        RTS
;
;
SHOP15          JSR SHOPLOAD  ;SENSEI
                JSR SHOPPICON
SHOP15A         JSR SHOPDEAL
                BCS SHOP15X
                JSR SHOPDEAL1
                BCS SHOP15A
                JSR LEHRZEIT
                LDA GEKAUFT
                CMP #MSENSEI-WAREN
                BNE SHOP15B
                LDA MAXWIT
                STA MOMWIT
                LDA #WIT
                ORA BALKENFLG
                STA BALKENFLG
SHOP15B         JSR SHOPPICOF
SHOP15X         RTS
;
;--- LADENBILD PRINTEN
;
SHOPPICOF       LDA SPICOFFDT
                BMI SHOPPICOX
                LDA #SHOPZS>
                LDY #ZSRAM2+$0600>
                LDX #2
                JSR SWAPCOPY
                LDA #'$'
                JSR SHOPPIC1
                JSR ESTOP
                INC ENEMYFLG
                JSR SPRONSCR
SHOPPICOX       JSR MAPONSCR
                LDA #0
                STA SHOPFLG
                RTS
;
SPICOFFDT       DAT 0
;
;
SHOPPICON       LDY TALKPERS
                LDA FIXPAANZ2,Y  ;OHNE
                STA SPICOFFDT
                BPL SHOPPICIN    ;BILD
                LDA #1
                STA SHOPFLG
                RTS
;
SHOPPICIN       LDX #63
SHOPPICB        LDA SHOPICCOL,X
                STA ZS2FARBDT+192,X
                DEX
                BPL SHOPPICB
;
                LDA #SHOPZS>
                LDY #ZSRAM2+$0600>
                LDX #2
                JSR SWAPCOPY
;
                LDA #32
                JSR SHOPPIC1
                LDY #0
SHOPPICI        LDA SHOPHEAD,Y
                EOR #38
                EOR #105
                BMI SHOPPICJ
                AND #63
                STA VRAM3+532,Y
                INY
                CPY #16
                BCC SHOPPICI
SHOPPICJ        AND #63
                STA VRAM3+532,Y
;
                JSR SHOPPIC2
                DEC SHOPFLG
                RTS
;
;
SHOPPIC1        LDY #39
SHOPPIC1A       STA VRAM3+520,Y
                DEY
                BPL SHOPPIC1A
                RTS
;
;
SHOPPIC2        LDA #VRAM3<
                LDY #VRAM3>
                LDX #CRAM>
                STA ZPA
                STY ZPA+1
                STA ZPB
                STX ZPB+1
                LDA #4
                STA A
                LDY #0
SHOPPIC2A       LDA (ZPA),Y
                TAX
                LDA ZS2FARBDT,X
                STA (ZPB),Y
                DEY
                BNE SHOPPIC2A
                INC ZPA+1
                INC ZPB+1
                DEC A
                BNE SHOPPIC2A
                LDA #2
                STA CRAM+800
                STA CRAM+801
                STA CRAM+802
                STA CRAM+803
                STA CRAM+805
                RTS
;
;
;--- NAMEN AUSGEBEN
;
PRNAME          LDA RANDOM
                AND #3
                LDX PRNAMETXT
                LDY PRNAMETXT+1
                JSR GUPSTRING
                LDA TALKPERS
                LDY #14
                JSR MULT8BIT
                CLC
                ADC #FIXPNAME<
                TAX
                TYA
                ADC #FIXPNAME>
                TAY
                JMP PRSTRING
;
;--- TYP AUSGEGEN
;
PRTYP           PHP
                LDX PRTYPTXT
                LDY PRTYPTXT+1
                JSR PRSTRING
                PLP
                BCS PRTYPA
                LDA #19
                JMP NORMTEXT
PRTYPA          LDX TALKSPR
                LDA SMTYP,X
PRTYPIN         AND #31
                PHA
                TAY
                LDA ENAMEDAT,Y
                LSR
                LSR
                CLC
                ADC #1
                LDX PRTYPTXT
                LDY PRTYPTXT+1
                JSR GUPSTRING
                PLA
                LDX #ENAMERAM<
                LDY #ENAMERAM>
                JSR GUPSTRING
                LDA #1
                JMP NPRINT
;
;
;
DEALHEAD        TXA
                PHA
                TYA
                PHA
                LDX GOLD
                LDY GOLD+1
                LDA #'0'
                JSR BYTEHEAD
                LDX GOLDTXT
                LDY GOLDTXT+1
                STX ZPA
                STY ZPA+1
                STX NMENUHPTR
                STY NMENUHPTR+1
                LDY #4
DEALHEADA       LDA BTESTRDTC,Y
                AND #127
                STA (ZPA),Y
                DEY
                BPL DEALHEADA
                PLA
                TAY
                PLA
                TAX
                RTS
;
;--- OFFER GOLD
;
TALKAKT         CMP #4
                BEQ TALKAKTA
                SEC
                RTS
TALKAKTA        LDX #10
                LDA #0
                JMP GOLDAB
;
;
LEHRZEIT        LDA #2
                TAY
                CLC
                ADC JAHR
                STA JAHR
                LDA JAHR+1
                ADC #0
                STA JAHR+1
                LDA RANDOM
                AND #7
                STA MONAT
                LDA RANDOM
                AND #15
                STA TAG
                LDA RANDOM
                AND #15
                STA STUNDE
                LDX #3
                JMP CLOCKEXE
;
;
WOLLEN          LDA #20
                JSR NORMTEXT
                LDA #1
                JSR NORMTEXT
                JMP WAITSTICK

