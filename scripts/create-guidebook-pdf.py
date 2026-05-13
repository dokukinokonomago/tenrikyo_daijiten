from __future__ import annotations

import math
import os
from dataclasses import dataclass
from typing import Iterable, Sequence

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.pdfgen import canvas


OUTPUT = "proposal/tenrikyo-ai-guidebook-option-draft.pdf"

PAGE_W, PAGE_H = landscape(A4)
MARGIN = 42
TOTAL_PAGES = 8

FONT_REG = "HeiseiKakuGo-W5"
FONT_MIN = "HeiseiMin-W3"


@dataclass(frozen=True)
class Palette:
    bg: colors.Color = colors.HexColor("#FFFDF8")
    ink: colors.Color = colors.HexColor("#2F3833")
    muted: colors.Color = colors.HexColor("#6C756E")
    green: colors.Color = colors.HexColor("#8FB79B")
    green_dark: colors.Color = colors.HexColor("#4E7D62")
    cream: colors.Color = colors.HexColor("#F5EBDD")
    lavender: colors.Color = colors.HexColor("#D7D0E8")
    lavender_dark: colors.Color = colors.HexColor("#7E719D")
    peach: colors.Color = colors.HexColor("#F1C9B8")
    gold: colors.Color = colors.HexColor("#D8BA72")
    line: colors.Color = colors.HexColor("#E7DED2")
    white: colors.Color = colors.HexColor("#FFFFFF")


P = Palette()


def register_fonts() -> None:
    pdfmetrics.registerFont(UnicodeCIDFont(FONT_REG))
    pdfmetrics.registerFont(UnicodeCIDFont(FONT_MIN))


def width(text: str, size: float, font: str = FONT_REG) -> float:
    return pdfmetrics.stringWidth(text, font, size)


def wrap_jp(text: str, max_width: float, size: float, font: str = FONT_REG) -> list[str]:
    lines: list[str] = []
    for paragraph in text.split("\n"):
        if not paragraph:
            lines.append("")
            continue
        current = ""
        for ch in paragraph:
            candidate = current + ch
            if width(candidate, size, font) <= max_width or not current:
                current = candidate
            else:
                lines.append(current)
                current = ch
        if current:
            lines.append(current)
    return lines


def text_block(
    c: canvas.Canvas,
    text: str,
    x: float,
    y: float,
    max_width: float,
    size: float = 18,
    leading: float | None = None,
    font: str = FONT_REG,
    color: colors.Color = P.ink,
    max_lines: int | None = None,
) -> float:
    leading = leading or size * 1.55
    c.setFont(font, size)
    c.setFillColor(color)
    lines = wrap_jp(text, max_width, size, font)
    if max_lines is not None:
        lines = lines[:max_lines]
    cursor = y
    for line in lines:
        c.drawString(x, cursor, line)
        cursor -= leading
    return cursor


def rounded_rect(
    c: canvas.Canvas,
    x: float,
    y: float,
    w: float,
    h: float,
    fill: colors.Color,
    stroke: colors.Color | None = None,
    radius: float = 14,
    line_width: float = 1,
) -> None:
    c.setFillColor(fill)
    if stroke:
        c.setStrokeColor(stroke)
        c.setLineWidth(line_width)
        c.roundRect(x, y, w, h, radius, fill=1, stroke=1)
    else:
        c.roundRect(x, y, w, h, radius, fill=1, stroke=0)


def pill(c: canvas.Canvas, label: str, x: float, y: float, fill: colors.Color, ink: colors.Color = P.ink) -> None:
    c.setFont(FONT_REG, 13)
    w = width(label, 13) + 28
    rounded_rect(c, x, y, w, 28, fill, radius=14)
    c.setFillColor(ink)
    c.drawString(x + 14, y + 8, label)


def soft_background(c: canvas.Canvas, page_no: int) -> None:
    c.setFillColor(P.bg)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    # Soft abstract page accents. Kept subtle so the deck stays calm and readable.
    c.setFillColor(colors.Color(P.green.red, P.green.green, P.green.blue, alpha=0.22))
    c.circle(PAGE_W - 48, PAGE_H - 34, 132, fill=1, stroke=0)
    c.setFillColor(colors.Color(P.lavender.red, P.lavender.green, P.lavender.blue, alpha=0.18))
    c.circle(42, 28, 96, fill=1, stroke=0)

    c.setStrokeColor(P.line)
    c.setLineWidth(0.8)
    c.line(MARGIN, 34, PAGE_W - MARGIN, 34)
    c.setFont(FONT_REG, 10)
    c.setFillColor(P.muted)
    c.drawRightString(PAGE_W - MARGIN, 20, f"{page_no} / {TOTAL_PAGES}")


def title(c: canvas.Canvas, main: str, sub: str | None = None) -> None:
    c.setFillColor(P.green_dark)
    c.setFont(FONT_REG, 30)
    c.drawString(MARGIN, PAGE_H - 78, main)
    if sub:
        c.setFillColor(P.muted)
        c.setFont(FONT_REG, 14)
        c.drawString(MARGIN, PAGE_H - 104, sub)


def card(
    c: canvas.Canvas,
    x: float,
    y: float,
    w: float,
    h: float,
    heading: str,
    body: str,
    accent: colors.Color = P.green,
    icon: str | None = None,
) -> None:
    rounded_rect(c, x, y, w, h, P.white, P.line, radius=16)
    c.setFillColor(accent)
    c.roundRect(x + 16, y + h - 44, 34, 28, 10, fill=1, stroke=0)
    if icon:
        c.setFont(FONT_REG, 16)
        c.setFillColor(P.white)
        c.drawCentredString(x + 33, y + h - 35, icon)
    c.setFillColor(P.ink)
    c.setFont(FONT_REG, 18)
    c.drawString(x + 60, y + h - 37, heading)
    text_block(c, body, x + 20, y + h - 76, w - 40, 14.5, 22, color=P.muted)


def check_item(c: canvas.Canvas, text: str, x: float, y: float, accent: colors.Color = P.green_dark) -> None:
    c.setFillColor(accent)
    c.circle(x + 8, y + 7, 7, fill=1, stroke=0)
    c.setStrokeColor(P.white)
    c.setLineWidth(1.8)
    c.line(x + 4.5, y + 7, x + 7.2, y + 4.2)
    c.line(x + 7.2, y + 4.2, x + 12, y + 10.8)
    text_block(c, text, x + 26, y + 1, 310, 15, 20, color=P.ink)


def mock_phone(c: canvas.Canvas, x: float, y: float, w: float, h: float) -> None:
    rounded_rect(c, x, y, w, h, colors.HexColor("#F7F2EA"), P.line, radius=26)
    rounded_rect(c, x + 14, y + 14, w - 28, h - 28, P.white, P.line, radius=20)
    c.setFont(FONT_REG, 14)
    c.setFillColor(P.green_dark)
    c.drawString(x + 32, y + h - 56, "質問してみる")
    rounded_rect(c, x + 32, y + h - 102, w - 64, 42, colors.HexColor("#F9F7F2"), P.line, radius=12)
    c.setFont(FONT_REG, 12)
    c.setFillColor(P.muted)
    c.drawString(x + 46, y + h - 85, "人間関係で悩んでいます")
    rounded_rect(c, x + 32, y + h - 150, 104, 28, colors.HexColor("#E8F1EA"), radius=14)
    c.setFillColor(P.green_dark)
    c.drawString(x + 47, y + h - 141, "送信")

    rounded_rect(c, x + 32, y + 66, w - 64, 116, colors.HexColor("#FBFAF6"), P.line, radius=14)
    c.setFont(FONT_REG, 13)
    c.setFillColor(P.ink)
    c.drawString(x + 48, y + 156, "資料に基づく手がかり")
    c.setFont(FONT_REG, 10.8)
    c.setFillColor(P.muted)
    for i, line in enumerate(["お気持ちを整理するための", "参考情報として、近い教えを", "出典と一緒に表示"]):
        c.drawString(x + 48, y + 132 - i * 18, line)
    rounded_rect(c, x + 48, y + 74, w - 96, 22, colors.HexColor("#FFF4E8"), radius=8)
    c.setFont(FONT_REG, 10)
    c.setFillColor(colors.HexColor("#8C6A36"))
    c.drawString(x + 58, y + 80, "出典：資料名 / 位置情報")


def draw_flow_arrow(c: canvas.Canvas, x1: float, y: float, x2: float, color: colors.Color = P.gold) -> None:
    c.setStrokeColor(color)
    c.setLineWidth(3)
    c.line(x1, y, x2, y)
    c.setFillColor(color)
    c.line(x2, y, x2 - 10, y + 6)
    c.line(x2, y, x2 - 10, y - 6)


def cover(c: canvas.Canvas) -> None:
    soft_background(c, 1)
    pill(c, "提案書オプション・仮作成", MARGIN, PAGE_H - 84, P.cream)
    c.setFont(FONT_REG, 36)
    c.setFillColor(P.green_dark)
    c.drawString(MARGIN, PAGE_H - 150, "天理教AI大辞典")
    c.setFont(FONT_REG, 30)
    c.setFillColor(P.ink)
    c.drawString(MARGIN, PAGE_H - 198, "かんたん利用ガイド")
    c.setFont(FONT_REG, 17)
    c.setFillColor(P.muted)
    c.drawString(MARGIN, PAGE_H - 236, "「こんなことができますよ」が、やさしく伝わる説明資料")

    rounded_rect(c, MARGIN, 92, 400, 118, colors.HexColor("#F8F0E4"), radius=18)
    text_block(
        c,
        "本資料は、開発中プロダクトの利用イメージを共有するための案です。正式承認・監修後の表現に合わせて、文言や画面例を調整できます。",
        MARGIN + 24,
        174,
        352,
        15,
        23,
        color=P.ink,
    )
    mock_phone(c, PAGE_W - 318, 80, 236, 330)


def slide_what(c: canvas.Canvas) -> None:
    soft_background(c, 2)
    title(c, "このアプリでできること", "登録済み資料をもとに、安心して調べられる入口をつくります")
    c.setFont(FONT_REG, 20)
    c.setFillColor(P.ink)
    text_block(
        c,
        "一般的なAIのように自由に答えるのではなく、登録済みの正式資料・許諾資料に基づいて、検索と説明を行います。",
        MARGIN,
        PAGE_H - 152,
        720,
        18,
        30,
    )
    card(c, 52, 190, 225, 145, "資料から探す", "悩み・疑問・用語を入力すると、関連する資料を探して表示します。", P.green, "1")
    card(c, 306, 190, 225, 145, "やさしく説明", "信仰のある方、初めての方など、相手に合わせて読みやすく整理します。", P.lavender_dark, "2")
    card(c, 560, 190, 225, 145, "出典を確認", "回答の近くに資料名や位置情報を表示し、根拠をたどれるようにします。", P.gold, "3")
    rounded_rect(c, 118, 92, 604, 56, colors.HexColor("#EEF5EF"), radius=18)
    c.setFont(FONT_REG, 18)
    c.setFillColor(P.green_dark)
    c.drawCentredString(PAGE_W / 2, 112, "ポイント：AIに任せきりにせず、資料と人の確認を大切にします")


def slide_scenes(c: canvas.Canvas) -> None:
    soft_background(c, 3)
    title(c, "利用シーンのイメージ", "日常の問いから、教えや資料に自然につながる導線です")
    scenes = [
        ("言葉を調べたい", "「ひながた」「にをいがけ」など、天理教特有の言葉をやさしく確認できます。", P.green),
        ("悩みの手がかりがほしい", "人間関係・家族・不安などの問いに対して、近い資料を紹介します。", P.peach),
        ("初めての方に説明したい", "専門用語を控え、勧誘のように見えない落ち着いた説明にします。", P.lavender_dark),
        ("教会で確認したい", "話の準備や資料確認のとき、出典と要点を見ながら整理できます。", P.gold),
    ]
    x_positions = [58, 433, 58, 433]
    y_positions = [292, 292, 130, 130]
    for idx, ((h, b, accent), x, y) in enumerate(zip(scenes, x_positions, y_positions), start=1):
        card(c, x, y, 348, 120, h, b, accent, str(idx))


def slide_steps(c: canvas.Canvas) -> None:
    soft_background(c, 4)
    title(c, "使い方は、できるだけ簡単に", "最初の画面から、迷わず質問できる流れを想定しています")
    step_w = 214
    base_y = 210
    steps = [
        ("1", "モードを選ぶ", "信仰のある方・初めての方・教会関係者の方から選びます。"),
        ("2", "質問を入れる", "悩み、用語、知りたいことをふだんの言葉で入力します。"),
        ("3", "出典と一緒に読む", "回答本文、資料名、関連用語を近い場所で確認します。"),
    ]
    for i, (num, h, b) in enumerate(steps):
        x = 62 + i * 268
        rounded_rect(c, x, base_y, step_w, 176, P.white, P.line, radius=18)
        c.setFillColor([P.green, P.lavender_dark, P.gold][i])
        c.circle(x + 44, base_y + 130, 24, fill=1, stroke=0)
        c.setFont(FONT_REG, 22)
        c.setFillColor(P.white)
        c.drawCentredString(x + 44, base_y + 122, num)
        c.setFont(FONT_REG, 20)
        c.setFillColor(P.ink)
        c.drawString(x + 78, base_y + 124, h)
        text_block(c, b, x + 24, base_y + 82, step_w - 48, 15, 23, color=P.muted)
        if i < 2:
            draw_flow_arrow(c, x + step_w + 18, base_y + 88, x + step_w + 50)
    rounded_rect(c, 76, 104, 690, 54, colors.HexColor("#F8F0E4"), radius=18)
    c.setFont(FONT_REG, 17)
    c.setFillColor(P.ink)
    c.drawCentredString(PAGE_W / 2, 124, "大きめの文字、明確なボタン、回答と出典を分けた見せ方で設計します")


def slide_modes(c: canvas.Canvas) -> None:
    soft_background(c, 5)
    title(c, "相手に合わせて、言葉の温度を変える", "同じ資料でも、読む人に合わせて説明の仕方を調整します")
    rows = [
        ("信仰のある方", "教義用語を必要に応じて使いながら、悩みに寄り添う表現にします。", P.green),
        ("初めての方", "専門用語を日常語に置き換え、押し付けや勧誘に見えない説明にします。", P.lavender_dark),
        ("教会関係者の方", "出典と要点を落ち着いて整理し、確認や準備に使いやすくします。", P.gold),
    ]
    for i, (h, b, accent) in enumerate(rows):
        y = 300 - i * 94
        rounded_rect(c, 78, y, 684, 72, P.white, P.line, radius=16)
        rounded_rect(c, 100, y + 19, 132, 34, colors.Color(accent.red, accent.green, accent.blue, alpha=0.34), radius=17)
        c.setFont(FONT_REG, 15)
        c.setFillColor(P.ink)
        c.drawCentredString(166, y + 30, h)
        text_block(c, b, 260, y + 44, 460, 15, 23, color=P.muted)
    c.setFont(FONT_REG, 17)
    c.setFillColor(P.green_dark)
    c.drawString(82, 96, "大切にすること")
    check_item(c, "断定しすぎない", 238, 94)
    check_item(c, "説教調にしない", 410, 94)
    check_item(c, "最終判断をAIが代行しない", 580, 94)


def slide_safety(c: canvas.Canvas) -> None:
    soft_background(c, 6)
    title(c, "安心して使うための設計", "宗教AIでは「できること」と同じくらい、境界線が重要です")
    left_x = 62
    right_x = 438
    rounded_rect(c, left_x, 130, 330, 250, colors.HexColor("#EEF5EF"), radius=18)
    rounded_rect(c, right_x, 130, 330, 250, colors.HexColor("#FFF4E8"), radius=18)
    c.setFont(FONT_REG, 22)
    c.setFillColor(P.green_dark)
    c.drawString(left_x + 26, 338, "安心につながる工夫")
    c.setFillColor(colors.HexColor("#8C6A36"))
    c.drawString(right_x + 26, 338, "AIに任せないこと")
    safe_items = ["出典がある範囲で回答する", "根拠不足なら回答を作らない", "回答ログを後から確認できる", "用語表記を辞書でそろえる"]
    guard_items = ["病気が治る等の保証をしない", "人生判断を代行しない", "他宗教・他団体を批判しない", "未確認資料を根拠にしない"]
    for i, item in enumerate(safe_items):
        check_item(c, item, left_x + 32, 292 - i * 44, P.green_dark)
    for i, item in enumerate(guard_items):
        check_item(c, item, right_x + 32, 292 - i * 44, colors.HexColor("#A46E42"))


def slide_option(c: canvas.Canvas) -> None:
    soft_background(c, 7)
    title(c, "提案書オプションとしての位置づけ", "本体開発とは別に、導入説明・共有・利用促進に使える資料です")
    card(
        c,
        58,
        246,
        338,
        132,
        "クライアント説明用",
        "仕様書だけでは伝わりにくい利用イメージを、数ページでやさしく共有できます。",
        P.green,
        "A",
    )
    card(
        c,
        444,
        246,
        338,
        132,
        "導入後の案内用",
        "利用者や関係者に向けて、使い方・注意点・相談先の考え方を説明できます。",
        P.lavender_dark,
        "B",
    )
    rounded_rect(c, 80, 122, 682, 74, P.white, P.line, radius=18)
    c.setFont(FONT_REG, 20)
    c.setFillColor(P.ink)
    c.drawString(110, 166, "納品イメージ")
    c.setFont(FONT_REG, 15)
    c.setFillColor(P.muted)
    c.drawString(110, 139, "PDFガイドブック / 操作説明版 / 画面イメージ入り版 / 監修後の正式表現反映版")
    pill(c, "次の打ち合わせで見せるラフ案として使用可能", 238, 70, colors.HexColor("#EEF5EF"), P.green_dark)


def slide_human_center(c: canvas.Canvas) -> None:
    soft_background(c, 8)
    title(c, "最後に、いちばん大切なこと", "AIの回答を、そのまま答えにしないために")

    rounded_rect(c, 70, 254, 702, 126, colors.HexColor("#EEF5EF"), radius=22)
    c.setFont(FONT_REG, 27)
    c.setFillColor(P.green_dark)
    c.drawString(104, 330, "AIは、資料へたどり着くための手がかりです。")
    c.setFont(FONT_REG, 20)
    c.setFillColor(P.ink)
    c.drawString(104, 294, "そこに心を通わせ、自分の言葉で伝えるのは人の役目です。")

    c.setFont(FONT_REG, 18)
    c.setFillColor(P.muted)
    text_block(
        c,
        "出てきた回答を読み、教えや資料の意味を自分の心で受け止め、相手の状況に合わせて言葉にすること。"
        "それが、この仕組みを生かすために欠かせない最後の仕上げです",
        82,
        220,
        688,
        16,
        28,
        color=P.ink,
    )

    items = [
        "教会の信者さん、会長さんたちが主役です",
        "AIに任せきりにせず、自分で考えて確かめる姿勢を大切にします",
        "身をもって伝える温かさは、人にしか担えません",
    ]
    for i, item in enumerate(items):
        check_item(c, item, 118, 132 - i * 38, P.green_dark)

    rounded_rect(c, 498, 72, 246, 74, colors.HexColor("#F8F0E4"), radius=18)
    c.setFont(FONT_REG, 16)
    c.setFillColor(colors.HexColor("#8C6A36"))
    c.drawCentredString(621, 112, "AIは支え役")
    c.setFont(FONT_REG, 19)
    c.setFillColor(P.ink)
    c.drawCentredString(621, 88, "伝える主役は人")


def build_pdf(output_path: str) -> None:
    register_fonts()
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    c = canvas.Canvas(output_path, pagesize=(PAGE_W, PAGE_H))
    c.setTitle("天理教AI大辞典 かんたん利用ガイド（提案書オプション案）")
    c.setAuthor("ITシステム制作")
    for draw in [cover, slide_what, slide_scenes, slide_steps, slide_modes, slide_safety, slide_option, slide_human_center]:
        draw(c)
        c.showPage()
    c.save()


if __name__ == "__main__":
    build_pdf(OUTPUT)
    print(os.path.abspath(OUTPUT))
