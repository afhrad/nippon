                ORG $1000
;
FILPAR          EQU $FFBA
FILNAM          EQU $FFBD
OPEN            EQU $FFC0
CLOSE           EQU $FFC3
ZPA             EQU $F8
ZPB             EQU $FA
ZPC             EQU $FC
COMMA           EQU $AEFD
GETBYTE         EQU $B79E
COMBYT          EQU $E200
GETAD           EQU $B7F7
FRMNUM          EQU $AD8A
FRMEVL          EQU $AD9E
FRESTR          EQU $B6A3
STRLO           EQU $33C
STRHI           EQU $33D
SLAENGE         EQU $33E
CHRGET          EQU $73
CHRGOT          EQU $79
A               EQU $340
ERRFLAG         EQU $33F
;
TEXTRAM         EQU $1400
TLAENGE         EQU $1000
TXTANF          EQU $6500
;
;
;
                LDA #ARTEFLIST<
                LDY #TEXTRAM>
                STA ZPA
                STY ZPA+1
                LDX #TLAENGE>
                LDY #0
EORLOOP         LDA (ZPA),Y
                EOR #105
                EOR #38
                STA (ZPA),Y
                INC ZPA
                BNE EORLOOP
                INC ZPA+1
                LDA ZPA+1
                DEX
                BNE EORLOOP
;
                LDA #7
                LDX #NAME<
                LDY #NAME>
                STX STRLO
                STY STRHI
                STA SLAENGE
                LDA #TEXTRAM<   ;AADR
                LDY #TEXTRAM>
                STA ZPA
                STY ZPA+1
                LDA #TEXTRAM+TLAENGE<
                LDY #TEXTRAM+TLAENGE>
                STA ZPB
                STY ZPB+1
                LDA #TXTANF<  ;ZADR
                LDY #TXTANF>
                STA ZPC
                STY ZPC+1
;
;* ABSPEICHERN BEST. BEREICHE *
;
SAVE            LDX #8
                LDA #1
                LDY #$60+1
                JSR FILPAR
                LDX STRLO
                LDY STRHI
                LDA SLAENGE
                JSR FILNAM
                JSR OPEN
                BCC L1
                LDX #3
                JMP $A43A
L1              LDX #1
                JSR $FFC9
                LDA ZPC
                JSR $FFD2
                LDA ZPC+1
                JSR $FFD2
                LDA 1
                PHA
                AND #254
                STA 1
                LDY #0
L2              LDA (ZPA),Y
                JSR $FFD2
                INC ZPA
                BNE L3
                INC ZPA+1
L3              LDA ZPA
                CMP ZPB
                BNE L2
                LDA ZPA+1
                CMP ZPB+1
                BNE L2
                PLA
                STA 1
                JSR $FFCC
                LDA #1
                JSR CLOSE
                RTS
;
NAME            DAT 'B TEXTE'
                DAT @$0359:0
;
;-------------------------------
;
                ORG TXTANF
;
TXT             DAT ARTEFLIST,SPELLIST
;
                DAT MAINMTXT,SPELL2TXT,NTEXTTXT,NMENUTXT,I16R2TXT
                DAT ICON1TXT,QUESTTXT,QHEADTXT,AHEADTXT,NOTALKTXT
                DAT ICON4TXT,ICON5TXT,ICON7TXT,TIMETXT,ICON8TXT
                DAT ICON9TXT,ICN15ATXT,ICN15BTXT,SHOP3TXT,SHOP14TXT
                DAT PRNAMETXT,PRTYPTXT,ICON2TXT,EQPCHKTXT,SPELL9TXT
                DAT TELFLDTXT,ICON6TXT,GAMENDTXT,ICON17TXT,ICON14TXT
                DAT SLEEPTXT,HUNGERTXT,STATTXT,GOLDTXT,ESHIPTXT,LSHIPTXT
                DAT SHOPDLTXT,FSPELLTXT,LOHNTXT,LEVELTXT,ICN5R2TXT,ICON19TXT
                DAT ICON16TXT,ENDTXT,ESTEEDTXT,ZAHLTXT,TELEPTXT,BUDDHATXT
                DAT SHOP0TXT,PAUSETXT,SHPDAMTXT,PTIMETXT,$FFFF,TIMSETTXT
;
;---------------------------------
ARTEFLIST       DAT 'DEN STEIN VON TOSH' 201
                DAT 'DIE PERLE VON K' 201
                DAT 'DIE FL[T' 197
                DAT 'DEN SPIEGEL DER ERD' 197
                DAT 'DREI R@DER'
                DAT 1 'AUS STEI' 206
                DAT 'DAS AMULET VON H' 201
                DAT 'DEN RING VON IGAK' 213
                DAT 'DIE KRISTALLKUGE' 204
                DAT 'DAS SPRUCHBUC' 200
                DAT 'EINE INSCHRIF' 212
;
;
SPELLIST        DAT 'SAIMUJ' 201
                DAT 'YUKUR' 201
                DAT 'KAJIBOR' 213
                DAT 'KAMBA' 206
                DAT 'NAOS' 213
                DAT 'TSURANUK' 213
                DAT 'MUKER' 213
                DAT 'MOSH' 193
                DAT 'KYOF' 213
                DAT 'DEGUCH' 201
;---------------------------------
;
;
MAINMTXT        DAT 'WILLKOMMEN IN NIPPO' 206
                DAT 'ALTES SPIE' 204
                DAT 'NEUES SPIE' 204
                DAT 'DIE' 1 'WELT VON NIPPON' 129
                DAT 'DEN ORT' 1 129
;
;---------------------------------
;
SPELL2TXT       DAT 'MAGIE ]BERTRAGEN AU' 198
;
;---------------------------------
;
NTEXTTXT        DAT 0 'DAS IST NICHT M[GLICH' 1 129
                DAT 1 '    KNOPF DR]CKE' 206
                DAT 0 ' BITTE LEGEN SIE DI' 197
                DAT 1 1 '  HAUPTDISKETTE EIN' 129
                DAT 1 1 '  KARTENDISKETTE EIN'  129
                DAT 1 1 ' STADTDISKETTE 1 EIN' 129
                DAT 1 1 ' STADTDISKETTE 2 EIN' 129
                DAT 0 'IHR BETRETET' 160
                DAT 0 1 'REGION' 186
                DAT 1 'WAFFE  :' 160
                DAT 1 'R]STUNG:' 160
                DAT ' GOLDST]CKE' 129
                DAT 'INTAK' 212
                DAT 'ABGENUTZ' 212
                DAT 'BESCH@DIG' 212
                DAT 'ZERST[R' 212
                DAT 1 'ALTER  :' 160
                DAT 1 'STAND  :' 160
                DAT 1 'SKLAVEN:' 160
                DAT ' NIEMANDEM' 129
                DAT 0 'WOLLT IHR WIRKLICH ?' 129
;
;
;---------------------------------
;
NMENUTXT        DAT '    NICHTS W@HLE' 206
                DAT ' KNOPF ZUM VERLASSE' 206
;
;---------------------------------
I16R2TXT        DAT 'NOR' 196
                DAT 'S]' 196
                DAT 'OS' 212
                DAT 'WES' 212
                DAT 'NICHTS PASSIERT' 129
                DAT 'EIN TIER ERSCHEINT,'
                DAT 1 'UND DEUTET IN'
                DAT 1 'RICHTUNG' 160
;
;---------------------------------
;
ICON1TXT        DAT 0 'IHR K@MPFT MIT' 129
;
;
;-------------------------------
;
ICON2TXT        DAT 0 'IHR ERHALTET' 1 129
                DAT ' ERFAHRUNGSPUNKT' 197
;
;---------------------------------
;
EQPCHKTXT       DAT ' GESTORBEN' 129
                DAT ' ZERRISSEN' 129
                DAT ' ZERBROCHEN' 129
;
;------------------------------
;
QUESTTXT        DAT ' UNTERT@NI' 199
                DAT ' FROM' 205
                DAT ' NORMA' 204
                DAT ' FREUNDLIC' 200
                DAT ' GOLD BIETEN' 196
                DAT ' ]BERLEGE' 206
                DAT ' BEDROHEN' 196
;
;---------------------------------
;
QHEADTXT        DAT 'WIE WIRD GESPROCHE' 206
;
;---------------------------------
;
AHEADTXT        DAT 'TEXT NOCHMAL SEHE' 206
;
;---------------------------------
;
NOTALKTXT       DAT 0 'SAYONARA.' 129
                DAT 'ES SCHWEIG' 212
                DAT 'ER SCHWEIG' 212
                DAT 'SIE SCHWEIG' 212
                DAT 'SIE SCHWEIGE' 206
;
;---------------------------------
;
ICON4TXT        DAT 'WAFFE WECHSEL' 206
                DAT 'R]STUNG WECHSEL' 206
                DAT 'WAFFE ABLEGE' 206
                DAT 'R]STUNG ABLEGE' 206
;
;---------------------------------
;
ICON5TXT        DAT 0 'IHR BESITZT JETZT' 129
;
                DAT ' FRAGEN ZU ' 191
                DAT 'GOL' 196
                DAT 'STATU' 211
                DAT 'GESUNDHEI' 212
                DAT 'WERKZEUG' 197
;
;---------------------------------
;
ICON7TXT        DAT 'SPIEL SPEICHER' 206
                DAT 'SPIEL VERLASSE' 206
                DAT 'PAUS' 197
                DAT 'SCHATTIERUNG AN/AU' 211
                DAT 'NEUE POSITIO' 206
                DAT 'MOMENTANE POSITIO' 206
                DAT 'KOLLISION AN/AU' 211
                DAT 'FEINDE AN/AU' 211
                DAT 'POK' 197
;
;---------------------------------
;
TIMETXT         DAT 0 'WIEVIELE STUNDEN' 1
                DAT 'SOLLEN VERGEHEN ?' 1 1 129
;
;---------------------------------
;
ICON8TXT        DAT ' SPRUCH W@HLE' 206
                DAT 0 'IHR BEHERRSCHT DEN' 129
                DAT '-SPRUC' 200
;---------------------------------
;
ICON9TXT        DAT 1 'ENERGIE VERBRAUCHT' 129
;
;---------------------------------
;
ICN15ATXT       DAT 0 '    DIE STUNDE' 160
                DAT '.' 1 '    DER MONAT DER' 1 '     ' 160
                DAT 'HAT' 160
                DAT '  TAGE GESEHEN' 1
                DAT '    IM JAHRE' 160
;
;---------------------------------
;
ICN15BTXT       DAT ' RATTE' 206
                DAT ' OCHSE' 206
                DAT '  TIGE' 210
                DAT '  HASE' 206
                DAT ' DRACHE' 206
                DAT 'SCHLANGE' 206
                DAT ' PFERD' 197
                DAT ' ZIEGE' 206
                DAT '  AFFE' 206
                DAT '  H@HN' 197
                DAT '  HUND' 197
                DAT ' KEILE' 210
;
;---------------------------------
;
SHOP3TXT        DAT 0 'VERZEIHT, HERR,'
                DAT 1 'ABER IHR BE-'
                DAT 1 'HERRSCHT BEREITS'
                DAT 1 'EUE' 210
;
;---------------------------------
;
SHOP14TXT       DAT 0 'IHR HABT MEIN R@TSEL'
                DAT 1 'BEREITS GEL[ST,'
                DAT 1 'TOSHIRO !' 129
                DAT 1 'ICH SEGNE EUCH,'
                DAT 1 'TOSHIRO ! DIE'
                DAT 1 'RICHTIGE ANTWORT WAR:' 129
                DAT 0 'FLUCH ]BER EUCH !' 1
                DAT 1 'DAS WAR FALSCH !!' 129
                DAT 0 1 'FEIGLING !' 129
;
;---------------------------------
;
PRNAMETXT       DAT 'GUTEN TAG ! ICH' 1
                DAT 'BIN' 160
                DAT 'NENNT MICH EINFACH' 129
                DAT 'KONNICHI-WA. ICH' 1
                DAT 'BIN' 160
                DAT 'ANGENEHM:' 129
;
;---------------------------------
;
PRTYPTXT        DAT 0 'IHR SPRECHT' 1
                DAT 'MI' 212
                DAT 160
                DAT ' EINEM' 160
                DAT ' EINER' 160
;
;------------------------------
;
;
SPELL9TXT       DAT 0 'IHR VERLA^T' 129
;
;---------------------------------
;
TELFLDTXT       DAT 0 'IHR BESITZT KEIN'
                DAT 1 'PASSENDES TORSYMBOL' 129
;
;---------------------------------
;
ICON6TXT        DAT 0 'IHR BETET ...' 129
                DAT 0 'IHR SEID AM RICHTIGEN'
                DAT 1 'ORT ZUR FALSCHEN ZEIT' 129
                DAT 0 'IHR WEIHT DEN BERG -'
                DAT 1 'IM TIEFSTEN S]DEN BE-'
                DAT 1 'GINNT EIN SPRO^ DES'
                DAT 1 'LEBENSBAUMES WIEDER'
                DAT 1 'ZU KEIMEN..' 174
                DAT 0 'DIESE ST@TTE IST'
                DAT 1 'SCHON GEWEIHT.' 129
;
;---------------------------------
;
GAMENDTXT       DAT 1 'VERSTORBEN.'
                DAT 1 'VERSUCHT ES ERNEUT..' 174
                DAT 1 'AN ALTERSSCHW@CH' 197
                DAT 'IM KAMP' 198
                DAT 1 'VOR ENTKR@FTUN' 199
                DAT 'IM NICHT' 211
                DAT 'IM LAUFE'
                DAT 1 'DER ZEI' 212
;
;---------------------------------
;
ICON17TXT       DAT 0 'IHR FINDET' 160
                DAT 'NICHTS' 129
                DAT 1 'EIN ARTEFAKT' 1 129
                DAT 'EIN PERGA-' 1 'MENT MIT DEM'
                DAT 1 'SPRUCH' 160
                DAT 1 'EINE LANDKARTE'
                DAT 1 'VON' 160
                DAT 1 'EINE STATU' 197
;
;---------------------------------
;
ICON14TXT       DAT 0 'HIER IST NICHTS' 129
                DAT 0 'WERT DES SCHATZES:' 1 129
;
;---------------------------------
;
SLEEPTXT        DAT 1 'IHR SCHLAFT EI' 206
                DAT 1 'IHR WACHT AU' 198
                DAT 1 'ABER EUER HUND WACH' 212
;
;---------------------------------
;
HUNGERTXT       DAT 0 'MAMPF ... (GULP) ' 161
                DAT 'EUER VORRA' 212
                DAT 'WIEVIEL ' 186
                DAT 0 'PLATZ F]R' 160
                DAT ' RATIONEN' 1 129
                DAT 'ST]CK' 160
;
;---------------------------------
;
STATTXT         DAT 1 'IHR SEID' 160
                DAT 'M]D' 197
                DAT 'NICHT M]D' 197
                DAT 'HUNGRI' 199
                DAT 'SAT' 212
                DAT 'KRAN' 203
                DAT 'IN DER' 1 'STADT' 160
                DAT 'VERFLUCH' 212
;
;---------------------------------
;
GOLDTXT         DAT '      GOLDST]CK' 197
;
;---------------------------------
;
ESHIPTXT        DAT 'EIN' 1 'SCHIFF' 129
                DAT 'EUER' 1 'SCHIFF' 129
                DAT 0 'IHR BETRETET' 160
;
;---------------------------------
;
LSHIPTXT        DAT 0 'IHR VERLA^T DAS'
                DAT 1 'SCHIFF' 129
                DAT 0 'IHR K[NNT EUER SCHIFF'
                DAT 1 'HIER NICHT VERLASSEN' 129
;
;---------------------------------
;
SHOPDLTXT       DAT 0 'IHR K[NNT NICHTS '
                DAT 1 'MEHR KAUFEN' 129
;
;---------------------------------
;
FSPELLTXT       DAT '  ' 31 '=LESEN/KNOPF=END' 197
                DAT 0 'DAS PERGAMENT ZER-'
                DAT 1 'F@LLT ZU ASCHE' 129
                DAT 'ETWAS,ABER'
                DAT 1 'IHR K[NNT ES NOCH'
                DAT 1 'NICHT BENUTZEN' 129
;
;---------------------------------
;
LOHNTXT         DAT 'VERPFLEGUNGSGELD F]R'
                DAT 1 'DIE SKLAVEN' 129
                DAT 0 'EIN SKLAVE FLIEHT MIT' 1
                DAT 'EURER WAFFE UND'
                DAT 1 'EURER R]STUNG.' 129
;
;---------------------------------
;
LEVELTXT        DAT 'ET' 193
                DAT 'AKIND' 207
                DAT 'ARTISA' 206
                DAT 'GAKUSH' 207
                DAT 'RONI' 206
                DAT 'SAMURA' 201
                DAT 'GOKENI' 206
                DAT 'HATAMOT' 207
                DAT 'DAIMY' 207
                DAT 'SHOGU' 206
;
;---------------------------------
;
ICN5R2TXT       DAT ' UN' 196
                DAT 1 'IHR K[NNTET ERKRANKE' 206
                DAT 0 'EUCH GEHT ES GU' 212
;
;---------------------------------
;
ICON19TXT       DAT 0 'IHR VERSUCHT EUCH'
                DAT 1 'ZU VERSTECKEN' 129
;
;---------------------------------
;
ICON16TXT       DAT 'W@HLE ARTEFAK' 212
                DAT 0 'DAS ARTEFAKT IST'
                DAT 1 'OHNE ENERGIE' 129
;
;---------------------------------
;
ENDTXT          DAT 0 '     DER KREIS'
                DAT 1 '   SCHLIE^T SICH.'
                DAT 1 ' DIE STATUEN ZIEHEN'
                DAT 1 'EUCH IN EINE WELT,'
                DAT 1 'DIE IHR SCHON KENNT' 174
;
                DAT 0 ' VOR EUREM GEISTIGEN'
                DAT 1 ' AUGE ERSCHEINT EINE'
                DAT 1 'BR]CKE, DIE SICH WIE'
                DAT 1 ' EIN WEITER BOGEN IN'
                DAT 1 'DAS NICHTS ERSTRECKT' 174
;
                DAT 0 'IHR DURCHQUERT DIE'
                DAT 1 'H[HLE IM INNERN DES'
                DAT 1 'SCH@DELS UND ERREICHT'
                DAT 1 'DAS ANDERE UFER' 174
;
;
                DAT 0 'IHR HABT DEN WILLEN,'
                DAT 1 'ABER NOCH NICHT DIE'
                DAT 1 'F@HIGKEITEN' 174
;
;---------------------------------
;
ESTEEDTXT       DAT 0 'MIT JOYSTICK DIE'
                DAT 1 'STARTRICHTUNG W@HLEN' 1
                DAT 1 'KNOPF DR]CKEN ZUM'
                DAT 1 'LANDEN UND ABSTEIGE' 206
                DAT 0 'DAS PFERD IST LAHM' 129
                DAT 1 'DAS PFERD LANDET' 129
;
;---------------------------------
;
ZAHLTXT         DAT 'RE' 201
                DAT 'CH' 201
                DAT 'N' 201
                DAT 'SA' 206
                DAT 'YONN' 207
                DAT 'G' 207
                DAT 'ROK' 213
                DAT 'SHIC' 200
                DAT 'HAC' 200
                DAT 'KY' 213
;
;---------------------------------
;
TELEPTXT        DAT 0 'IHR H[RT EINE FL]S-'
                DAT 1 'TERNDE STIMME SAGEN' 129
                DAT 0 'DIE KUGEL DREHT SICH'
                DAT 1 ' WOHIN WOLLT IHR ?' 1 1 129
;
;---------------------------------
;
BUDDHATXT       DAT 0 'DIE STATUE ERWACHT'
                DAT 1 'UND SPRICHT: GIB MIR'
                DAT 1 'DEIN' 197
                DAT 1 1 'KNOPF ZUM GEBE' 206
                DAT '. ABER' 1 'IHR ENTDECKT NICHTS'
                DAT 1 'AU^ERGEW[HNLICHE' 211
                DAT 0 'DANKE,GEHT IN FRIEDEN' 129
                DAT 0 'WOLLT IHR MICH'
                DAT 1 'BETR]GEN ?' 129
;
;---------------------------------
;
SHOP0TXT        DAT 0 'SOVIEL K[NNT IHR'
                DAT 1 'ALLEIN NICHT TRAGEN' 129
                DAT 0 'IHR TRAGT BEREITS'
                DAT 1 'EIN SOLCHES TEIL.' 129
;
;---------------------------------
;
PAUSETXT        DAT 0 '        PAUSE' 1 129
;
;---------------------------------
;
SHPDAMTXT       DAT 1 'DAS SCHIFF IST' 129
                DAT 1 'IHR HABT KEIN SCHIFF' 129
;
;---------------------------------
;
PTIMETXT        DAT 0 'BISHERIGE SPIELZEIT :' 1 129
                DAT ' TAG(E),' 129
                DAT ' STUNDE(N) UND' 129
                DAT ' MINUTE(N)' 174
;
;---------------------------------
;
TIMSETTXT       DAT 'TAG  ' 186
                DAT 'MONAT' 186
                DAT 'JAHR ' 186
                DAT 0 '      SO SEI ES' 1 129

