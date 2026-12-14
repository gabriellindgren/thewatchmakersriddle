"""Build Vale Dial and Vale Pen from original lettering. Run with Python and fontTools."""
from math import hypot, sin
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path

# Single-stroke drawings in a 700-unit cap height, y up.
letters = {
'A':'M0 0 L214 700 L430 0 M75 240 Q205 252 355 240',
'B':'M35 0V700 M5 692 C459 753 425 365 44 367 C545 429 459 -74 9 10',
'C':'M425 565 C358 808 25 743 24 350 C23 -25 337 -97 438 129',
'D':'M28 0V700 M6 696 C584 741 557 -42 6 6',
'E':'M352 695 Q200 687 30 700 V0 Q200 13 370 4 M30 355 Q152 366 287 353',
'F':'M30 0 V700 Q206 685 367 700 M30 352 Q168 364 289 350',
'G':'M449 565 C340 832 12 702 22 342 C30 33 241 -84 424 60 V296 M288 296 H474',
'H':'M30 0V700 M418 0V700 M30 347 Q224 365 418 347',
'I':'M40 0V700',
'J':'M16 129 C45 -92 294 -37 291 177 V700',
'K':'M30 0V700 M389 700 L33 290 M187 468 Q294 146 438 -5',
'L':'M30 700 V0 Q182 19 356 0',
'M':'M12 0 L43 700 L285 56 L516 700 L552 0',
'N':'M25 0 V700 L431 0 V700',
'O':'M249 704 C-48 705 -50 -6 241 -5 C535 -4 536 702 249 704',
'P':'M30 0V700 M8 693 C503 768 487 280 30 328',
'Q':'M249 704 C-48 705 -50 -6 241 -5 C535 -4 536 702 249 704 M181 99 C251 160 343 -132 533 -59',
'R':'M30 0V700 M8 692 C506 770 457 284 31 342 M161 338 C278 316 311 9 465 -14',
'S':'M367 579 C320 797 -44 706 37 479 C90 317 413 356 390 137 C367 -48 60 -53 13 129',
'T':'M0 698 Q201 681 432 698 M216 694 V0',
'U':'M27 700 V211 C26 -84 414 -79 415 213 V700',
'V':'M0 700 L219 0 L447 700',
'W':'M0 700 L149 4 L317 591 L481 5 L643 700',
'X':'M0 699 L426 0 M10 0 L419 700',
'Y':'M0 700 L219 342 L433 700 M219 342 V0',
'Z':'M12 694 Q190 684 398 700 L6 0 Q237 17 422 4',
'’':'M34 667 Q79 586 0 530',
',':'M32 44 Q63 -15 0 -81',
'.':'M14 16 L17 27',
'-':'M0 223 L237 240',
'a':'M294 319 C240 503 22 379 22 142 C22 -120 269 46 297 369 Q249 -135 402 68',
'b':'M25 47 C32 877 142 881 99 562 Q81 398 23 254 C121 514 349 450 320 217 Q289 -65 41 22',
'c':'M285 323 C252 526 20 384 21 148 Q25 -97 321 85',
'd':'M306 308 C258 511 17 393 16 132 C16 -113 252 2 299 387 Q359 859 348 668 Q257 -163 418 65',
'e':'M21 184 C371 264 280 537 105 373 C-43 240 -6 -133 317 63',
'f':'M263 633 C81 913 101 264 93 -73 Q84 -286 6 -154 M0 374 Q147 399 254 400',
'g':'M296 298 C240 504 21 389 21 129 C19 -92 256 6 300 397 C297 117 322 -272 97 -230 C-118 -186 188 42 397 80',
'h':'M18 5 Q26 766 107 710 Q182 649 30 311 L20 54 C40 367 316 591 301 266 Q283 -100 408 54',
'i':'M27 393 Q-16 -138 143 56 M44 557 L51 577',
'j':'M166 391 Q214 -356 14 -185 M174 556 L183 575',
'k':'M16 3 L56 703 M302 401 Q228 289 33 188 M136 244 Q280 -73 374 54',
'l':'M38 279 C228 787 53 897 23 392 Q-17 -118 170 63',
'm':'M19 398 L17 21 C41 322 223 593 224 254 L224 16 C248 403 453 573 444 223 Q436 -117 552 54',
'n':'M20 394 L17 12 C60 386 307 563 290 242 Q269 -111 402 57',
'o':'M201 398 C22 463 -74 14 136 0 C320 -16 386 401 190 400',
'p':'M42 390 L17 -217 M35 114 C67 442 346 544 326 236 Q295 -51 44 27',
'q':'M301 301 C223 549 -38 324 41 63 Q156 -121 304 380 L286 -208',
'r':'M20 390 L21 6 Q56 493 248 371',
's':'M240 334 C225 493 -68 375 66 242 C104 206 289 184 231 63 Q139 -69 12 50',
't':'M108 595 C106 359 -10 -140 255 62 M4 362 L233 382',
'u':'M16 387 Q-18 -286 287 216 L319 391 Q250 -105 415 65',
'v':'M8 385 Q97 -370 338 387',
'w':'M16 390 Q33 -347 247 344 Q320 -308 504 402',
'x':'M19 372 Q97 415 184 201 Q272 -40 365 41 M26 9 L327 396',
'y':'M20 389 Q-7 -284 296 220 L315 393 Q331 -386 68 -210 Q-14 -108 396 89',
'z':'M14 365 L292 395 L14 10 Q199 84 340 -23',
}

class Outline(BasePen):
    def __init__(self):
        super().__init__(None)
        self.paths=[]
    def _moveTo(self,p):self.paths.append([p])
    def _lineTo(self,p):self.paths[-1].append(p)
    def _curveToOne(self,a,b,c):
        p=self.paths[-1][-1]
        for j in range(1,21):
            t=j/20;u=1-t
            self._lineTo(tuple(u**3*p[i]+3*t*u*u*a[i]+3*t*t*u*b[i]+t**3*c[i] for i in range(2)))

def build(script):
    family='Vale Pen' if script else 'Vale Dial'
    glyphs={};metrics={};cmap={}
    for char in ['.notdef',' ',*letters]:
        key='space' if char==' ' else char if len(char)>1 else 'uni%04X'%ord(char)
        if len(char)==1:cmap[ord(char)]=key
        pen=TTGlyphPen(None)
        drawing=Outline()
        path=letters.get(char if script else char.upper(),'')
        if path:parse_path(path,drawing)
        small=not script and char.islower()
        contours=[]
        for points in drawing.paths:
            left=[];right=[]
            for j,(x,y) in enumerate(points):
                ax,ay=points[max(0,j-1)];bx,by=points[min(len(points)-1,j+1)]
                dx=bx-ax;dy=by-ay;length=hypot(dx,dy) or 1
                dx/=length;dy/=length
                r=(12+13*abs(dy+.35*dx)) if script else (14+22*abs(dy+.25*dx))
                if char in '.,’':r=29
                left.append((x-dy*r,y+dx*r));right.append((x+dy*r,y-dx*r))
                if not script and j in [0,len(points)-1] and char not in 'OSCQ.,’-' and (y<19 or y>685):
                    v=1 if y<19 else -1
                    serif=[(x-66,y-6*v),(x+66,y-6*v),(x+64,y+7*v),(x,y+58*v),(x-64,y+7*v)]
                    contours.append(serif[::-1] if v==1 else serif)
            contours.append(left+right[::-1])
        sx=.76 if small else 1
        sy=.73 if small else 1
        offset=8*sin(ord(char)*1.3) if script and len(char)==1 else 0
        for line in contours:
            for j,(x,y) in enumerate(line):
                (pen.lineTo if j else pen.moveTo)((x*sx+(.215*y if script else 0),y*sy+offset))
            pen.closePath()
        glyph=pen.glyph()
        if contours:
            glyph.recalcBounds(None)
            margin=20 if script else 34
            dx=margin-glyph.xMin
            if script:dx=margin-min(x for line in contours for x,y in line)
            glyph.coordinates.translate((round(dx),0));glyph.recalcBounds(None)
            width=round(max(x for line in contours for x,y in line)+dx+margin) if script else glyph.xMax+margin
            metrics[key]=(width,glyph.xMin)
            glyph.flags[0]|=0x40
        else:metrics[key]=(230,0)
        glyphs[key]=glyph
    cmap[39]=cmap[8217]
    fb=FontBuilder(1000,isTTF=True)
    fb.setupGlyphOrder(list(glyphs));fb.setupCharacterMap(cmap)
    fb.setupGlyf(glyphs);fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=820,descent=-270)
    fb.setupNameTable(dict(familyName=family,styleName='Regular',uniqueFontIdentifier=family+' 1.0',fullName=family,psName=family.replace(' ','')+'-Regular'))
    fb.setupOS2(sTypoAscender=820,sTypoDescender=-270,usWinAscent=900,usWinDescent=300,sCapHeight=700,sxHeight=400 if script else 510)
    fb.setupPost();fb.setupMaxp()
    fb.save(Path(__file__).resolve().parents[1]/'dist/type'/(family.lower().replace(' ','-')+'.ttf'))

build(False)
build(True)
