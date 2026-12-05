#!/usr/bin/env python3
"""Generuje szablony JSON motywu KLARVO (templates/*.json).

Szablony można później edytować w Edytorze motywu Shopify – ten skrypt służy
jedynie do odtworzenia stanu początkowego.
"""
import json, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
HEADER = ("/*\n * ------------------------------------------------------------\n"
          " * IMPORTANT: The contents of this file are auto-generated.\n"
          " *\n * This file may be updated by the Shopify admin theme editor\n"
          " * or related systems. Please exercise caution as any changes\n"
          " * made to this file may be overwritten.\n"
          " * ------------------------------------------------------------\n */\n")


def blocks(items):
    out, order = {}, []
    for i, (btype, settings) in enumerate(items, 1):
        key = "%s-%d" % (btype.replace("_", "-"), i)
        out[key] = {"type": btype, "settings": settings}
        order.append(key)
    return {"blocks": out, "block_order": order}


def section(stype, settings, items=None):
    s = {"type": stype, "settings": settings}
    if items is not None:
        s.update(blocks(items))
    return s


def write(name, sections, order=None):
    data = {"sections": sections, "order": order or list(sections.keys())}
    with open(os.path.join(ROOT, "templates", name), "w") as fh:
        fh.write(HEADER)
        json.dump(data, fh, ensure_ascii=False, indent=2)
        fh.write("\n")


PH = "[Uzupełnij na podstawie specyfikacji producenta]"

# ------------------------------------------------------------------ wspólne sekcje
def features_main(extra=None):
    st = {"color_scheme": "scheme-1", "layout": "cards", "marker": "icon", "columns": 3,
          "heading_alignment": "left", "eyebrow": "Zalety",
          "heading": "Więcej czasu. Mniej obowiązków.",
          "text": "<p>Robot przejmuje jedno z najbardziej uciążliwych domowych zajęć – mycie szyb.</p>",
          "padding_top": 112, "padding_bottom": 112}
    if extra:
        st.update(extra)
    return section("klarvo-features", st, [
        ("feature", {"icon": "timer", "title": "Oszczędza Twój czas",
                     "text": "<p>Robot myje szybę samodzielnie, a Ty zajmujesz się czymś innym.</p>"}),
        ("feature", {"icon": "shield", "title": "Bezpieczna praca na szybie",
                     "text": "<p>Nie musisz wychylać się z okna ani wchodzić na drabinę. Zasady bezpiecznego użytkowania znajdziesz w opisie urządzenia.</p>"}),
        ("feature", {"icon": "remote", "title": "Pilot zdalnego sterowania",
                     "text": "<p>Uruchamiasz i zatrzymujesz pracę robota z dystansu.</p>"}),
        ("feature", {"icon": "pad", "title": "Wymienne pady czyszczące",
                     "text": "<p>Pady łatwo zdjąć i wymienić na czyste.</p>"}),
        ("feature", {"icon": "layers", "title": "Różne rodzaje szyb",
                     "text": "<p>" + PH.replace("]", ": obsługiwane rodzaje i grubości szkła]") + "</p>"}),
        ("feature", {"icon": "robot", "title": "Kompaktowa konstrukcja",
                     "text": "<p>" + PH.replace("]", ": wymiary i masa urządzenia]") + "</p>"}),
    ])


def steps():
    return section("klarvo-steps", {"color_scheme": "scheme-2", "eyebrow": "Sposób działania",
                                    "heading": "Trzy kroki do czystej szyby.",
                                    "text": "<p>Przygotowanie zajmuje chwilę. Resztę robi robot.</p>",
                                    "padding_top": 112, "padding_bottom": 112}, [
        ("step", {"title": "Przygotuj", "text": "<p>Załóż czyste pady, podłącz zasilanie i zabezpiecz urządzenie zgodnie z instrukcją producenta.</p>"}),
        ("step", {"title": "Umieść na szybie", "text": "<p>Przyłóż robota do szyby i włącz go. Urządzenie utrzyma się na powierzchni.</p>"}),
        ("step", {"title": "Uruchom", "text": "<p>Rozpocznij pracę przyciskiem lub pilotem. Po zakończeniu zdejmij robota z szyby.</p>"}),
    ])


def gallery(heading="Z bliska."):
    return section("klarvo-gallery", {"color_scheme": "scheme-1", "eyebrow": "Galeria", "heading": heading,
                                      "padding_top": 112, "padding_bottom": 112}, [
        ("image", {"fallback_image": "robot-front", "caption": "Robot do mycia okien"}),
        ("image", {"fallback_image": "detail", "caption": "Panel sterowania i pilot"}),
        ("image", {"fallback_image": "pads", "caption": "Wymienne pady czyszczące"}),
        ("image", {"fallback_image": "remote", "caption": "Pilot zdalnego sterowania"}),
    ])


SPEC_ROWS = ["Wymiary", "Masa", "Zasilanie", "Moc znamionowa", "Sposób utrzymania na szybie",
             "Zasilanie awaryjne", "Długość przewodu zasilającego", "Sterowanie", "Tryby pracy",
             "Rodzaje powierzchni", "Poziom hałasu", "Zawartość zestawu", "Certyfikaty i oznaczenia", "Gwarancja"]


def specs(scheme="scheme-2"):
    return section("klarvo-specs", {"color_scheme": scheme, "eyebrow": "Specyfikacja", "heading": "Dane techniczne",
                                    "text": "<p>Parametry podajemy zgodnie z dokumentacją producenta.</p>",
                                    "empty_message": "<p>Szczegółowa specyfikacja techniczna jest w przygotowaniu. Jeśli potrzebujesz konkretnych parametrów przed zakupem, napisz do nas.</p>",
                                    "padding_top": 112, "padding_bottom": 112},
                   [("row", {"label": r, "value": ""}) for r in SPEC_ROWS])


def faq(scheme="scheme-1"):
    return section("klarvo-faq", {"color_scheme": scheme, "eyebrow": "FAQ", "heading": "Najczęstsze pytania",
                                  "text": "<p>Nie znalazłeś odpowiedzi? <a href=\"/pages/kontakt\" title=\"Kontakt\">Napisz do nas</a>.</p>",
                                  "structured_data": True, "padding_top": 112, "padding_bottom": 112}, [
        ("question", {"question": "Na jakich oknach mogę używać robota?",
                      "answer": "<p>[Uzupełnij na podstawie specyfikacji producenta: rodzaje szyb, minimalny rozmiar powierzchni, okna bezramowe.]</p>"}),
        ("question", {"question": "Czy robot może myć okna od zewnątrz?",
                      "answer": "<p>[Uzupełnij na podstawie instrukcji producenta. Opisz zasady użycia linki zabezpieczającej i warunki pracy na zewnątrz.]</p>"}),
        ("question", {"question": "Jak długo trwa mycie jednej szyby?",
                      "answer": "<p>[Uzupełnij na podstawie specyfikacji producenta.]</p>"}),
        ("question", {"question": "Co znajduje się w zestawie?",
                      "answer": "<p>[Uzupełnij zgodnie z faktyczną zawartością opakowania od dostawcy.]</p>"}),
        ("question", {"question": "Jak zamówić i zapłacić?",
                      "answer": "<p>Dodaj produkt do koszyka i przejdź do bezpiecznej kasy Shopify. Dostępne metody płatności zobaczysz na etapie płatności.</p>"}),
        ("question", {"question": "Czy mogę zwrócić urządzenie?",
                      "answer": "<p>Jako konsument możesz odstąpić od umowy zawartej na odległość w terminie 14 dni bez podania przyczyny. Szczegóły znajdziesz na stronie <a href=\"/pages/zwroty-i-reklamacje\" title=\"Zwroty i reklamacje\">Zwroty i reklamacje</a>.</p>"}),
    ])


def cta():
    return section("klarvo-cta", {"color_scheme": "scheme-4", "eyebrow": "KLARVO",
                                  "heading": "Odzyskaj czas, który poświęcasz na mycie okien.",
                                  "text": "<p>Robot do mycia okien – zamów online i płać bezpiecznie.</p>",
                                  "product": "", "show_price": True, "price_note": "brutto",
                                  "enable_add_to_cart": True, "button_label": "Wybierz wariant",
                                  "link_label": "Szczegóły produktu", "padding_top": 128, "padding_bottom": 128}, [
        ("assurance", {"icon": "lock", "text": "Bezpieczna płatność w Shopify Checkout"}),
        ("assurance", {"icon": "return", "text": "14 dni na odstąpienie od umowy"}),
        ("assurance", {"icon": "chat", "text": "Pomoc przez formularz kontaktowy"}),
    ])


# ------------------------------------------------------------------ strona główna
write("index.json", {
    "hero": section("klarvo-hero", {
        "layout": "split", "color_scheme": "scheme-2", "eyebrow": "Robot do mycia okien",
        "heading": "Czyste okna. Bez wysiłku.", "heading_tag": "h1",
        "text": "<p>Automatyczny robot, który myje szyby za Ciebie. Umieść go na oknie, uruchom pilotem i zajmij się tym, co naprawdę lubisz.</p>",
        "show_price": True, "product": "", "price_note": "brutto",
        "button_label": "Poznaj urządzenie", "button_link": "", "button2_label": "Kup teraz", "button2_link": "",
        "fallback_image": "robot-front", "image_blend": True, "eager": True,
        "padding_top": 56, "padding_bottom": 56}),
    "showcase": section("klarvo-showcase", {
        "color_scheme": "scheme-1", "image_position": "left", "eyebrow": "Poznaj robota",
        "heading": "Zaprojektowany do pracy na szybie.",
        "text": "<p>Kompaktowy robot utrzymuje się na szybie i porusza się po niej samodzielnie, przecierając ją wymiennymi padami czyszczącymi. Ty decydujesz, kiedy rozpocząć pracę – resztą zajmuje się urządzenie.</p>",
        "button_label": "Pełny opis urządzenia", "button_link": "/pages/o-urzadzeniu",
        "fallback_image": "detail", "image_blend": False, "padding_top": 112, "padding_bottom": 112}, [
        ("point", {"title": "Sterowanie pilotem", "text": "<p>Uruchamiaj i zatrzymuj pracę robota z dystansu.</p>"}),
        ("point", {"title": "Wymienne pady", "text": "<p>Pady czyszczące są wymienne – łatwo utrzymasz je w czystości.</p>"}),
        ("point", {"title": "Prosta obsługa", "text": "<p>Kilka kroków przygotowania i robot jest gotowy do pracy.</p>"}),
    ]),
    "features": features_main({"color_scheme": "scheme-1", "padding_top": 0}),
    "steps": steps(),
    "gallery": gallery(),
    "specs": specs("scheme-1"),
    "faq": faq("scheme-2"),
    "cta": cta(),
})

# ------------------------------------------------------------------ produkt
write("product.json", {
    "main": {
        "type": "main-product",
        **blocks([
            ("text", {"text": "{{ product.vendor }}", "text_style": "uppercase"}),
            ("title", {}),
            ("price", {}),
            ("variant_picker", {"picker_type": "button", "swatch_shape": "circle"}),
            ("quantity_selector", {}),
            ("buy_buttons", {"show_dynamic_checkout": True, "show_gift_card_recipient": False}),
            ("klarvo_info", {"show_delivery": True, "delivery_link_label": "Dostawa i płatności",
                             "icon_1": "lock", "text_1": "Bezpieczna płatność w Shopify Checkout",
                             "icon_2": "return", "text_2": "14 dni na odstąpienie od umowy zawartej na odległość",
                             "icon_3": "chat", "text_3": ""}),
            ("description", {}),
            ("collapsible_tab", {"heading": "Zawartość zestawu", "icon": "none",
                                 "content": "<p>[Uzupełnij zgodnie z faktyczną zawartością opakowania od dostawcy.]</p>"}),
            ("collapsible_tab", {"heading": "Bezpieczeństwo użytkowania", "icon": "none",
                                 "content": "<p>Przed pierwszym użyciem przeczytaj instrukcję obsługi producenta i stosuj się do zawartych w niej ostrzeżeń.</p>"}),
            ("share", {"share_label": "Udostępnij"}),
        ]),
        "settings": {"enable_sticky_info": True, "color_scheme": "scheme-1", "media_position": "left",
                     "gallery_layout": "thumbnail", "media_size": "large", "constrain_to_viewport": True,
                     "media_fit": "contain", "image_zoom": "lightbox", "mobile_thumbnails": "show",
                     "hide_variants": True, "enable_video_looping": False,
                     "padding_top": 36, "padding_bottom": 56},
    },
    "features": features_main({"color_scheme": "scheme-2", "padding_top": 112}),
    "steps": steps() | {"settings": steps()["settings"] | {"color_scheme": "scheme-1"}},
    "specs": specs("scheme-2"),
    "faq": faq("scheme-1"),
})

# ------------------------------------------------------------------ O urządzeniu
write("page.o-urzadzeniu.json", {
    "hero": section("klarvo-hero", {
        "layout": "split", "color_scheme": "scheme-2", "eyebrow": "O urządzeniu",
        "heading": "Robot, który myje okna za Ciebie.", "heading_tag": "h1",
        "text": "<p>Poznaj zasadę działania, zastosowanie i zasady bezpiecznego użytkowania automatycznego robota do mycia okien.</p>",
        "show_price": True, "product": "", "price_note": "brutto",
        "button_label": "Kup teraz", "button_link": "", "button2_label": "Specyfikacja", "button2_link": "#specyfikacja",
        "fallback_image": "robot-front", "image_blend": True, "eager": True,
        "padding_top": 56, "padding_bottom": 56}),
    "showcase": section("klarvo-showcase", {
        "color_scheme": "scheme-1", "image_position": "right", "eyebrow": "Prezentacja",
        "heading": "Mniej czasu przy oknie. Więcej dla siebie.",
        "text": "<p>Robot porusza się po szybie samodzielnie i przeciera ją wymiennymi padami czyszczącymi. Pracą sterujesz przyciskiem na obudowie lub pilotem.</p><p>[Uzupełnij opis na podstawie specyfikacji producenta: sposób utrzymania na szybie, tryby i trasy czyszczenia, czujniki krawędzi.]</p>",
        "button_label": "", "button_link": "",
        "fallback_image": "detail", "image_blend": False, "padding_top": 112, "padding_bottom": 112}, [
        ("point", {"title": "Sterowanie", "text": "<p>Pilot zdalnego sterowania i przycisk na obudowie.</p>"}),
        ("point", {"title": "Pady czyszczące", "text": "<p>Wymienne pady, które łatwo zdjąć i założyć.</p>"}),
        ("point", {"title": "Zasilanie", "text": "<p>" + PH.replace("]", ": sposób zasilania i zasilanie awaryjne]") + "</p>"}),
    ]),
    "steps": steps(),
    "usage": section("klarvo-features", {
        "color_scheme": "scheme-1", "layout": "plain", "marker": "icon", "columns": 4,
        "heading_alignment": "left", "eyebrow": "Zastosowanie", "heading": "Gdzie sprawdzi się robot.",
        "text": "<p>Listę powierzchni dopuszczonych do pracy zawsze potwierdzaj w instrukcji producenta.</p>",
        "padding_top": 112, "padding_bottom": 112}, [
        ("feature", {"icon": "window", "title": "Okna w domu i mieszkaniu", "text": "<p>Regularne mycie szyb bez drabiny i wychylania się z okna.</p>"}),
        ("feature", {"icon": "home", "title": "Drzwi balkonowe i tarasowe", "text": "<p>Duże przeszklenia, których ręczne mycie zajmuje najwięcej czasu.</p>"}),
        ("feature", {"icon": "layers", "title": "Ścianki i witryny szklane", "text": "<p>[Potwierdź u dostawcy obsługiwane rodzaje i grubość szkła.]</p>"}),
        ("feature", {"icon": "check", "title": "Inne gładkie powierzchnie", "text": "<p>[Uzupełnij listę powierzchni dopuszczonych przez producenta.]</p>"}),
    ]),
    "specs": specs("scheme-2"),
    "gallery": gallery("Galeria."),
    "safety": section("klarvo-features", {
        "color_scheme": "scheme-3", "layout": "list", "marker": "icon", "columns": 2,
        "heading_alignment": "left", "eyebrow": "Bezpieczeństwo", "heading": "Zasady bezpiecznego użytkowania.",
        "text": "<p>Poniższe zasady mają charakter ogólny. Zawsze stosuj się do instrukcji obsługi dołączonej przez producenta.</p>",
        "padding_top": 112, "padding_bottom": 112}, [
        ("feature", {"icon": "info", "title": "Instrukcja producenta", "text": "<p>Przed pierwszym użyciem przeczytaj instrukcję obsługi i zachowaj ją na przyszłość.</p>"}),
        ("feature", {"icon": "link", "title": "Linka zabezpieczająca", "text": "<p>Podczas pracy na zewnętrznej stronie okna stosuj linkę zabezpieczającą i mocuj ją zgodnie z instrukcją producenta.</p>"}),
        ("feature", {"icon": "power", "title": "Zasilanie", "text": "<p>Używaj wyłącznie zasilacza i przewodów dołączonych do zestawu. Nie używaj urządzenia z uszkodzonym przewodem.</p>"}),
        ("feature", {"icon": "window", "title": "Stan szyby", "text": "<p>Nie uruchamiaj robota na pękniętej lub uszkodzonej szybie.</p>"}),
        ("feature", {"icon": "drop", "title": "Warunki zewnętrzne", "text": "<p>Nie używaj urządzenia na zewnątrz podczas deszczu, silnego wiatru lub mrozu.</p>"}),
        ("feature", {"icon": "shield", "title": "Nadzór", "text": "<p>Nie pozostawiaj pracującego urządzenia bez nadzoru i trzymaj je poza zasięgiem dzieci.</p>"}),
    ]),
    "faq": faq("scheme-1"),
    "cta": cta(),
})

# ------------------------------------------------------------------ kontakt
write("page.contact.json", {
    "contact": section("klarvo-contact", {
        "color_scheme": "scheme-1", "eyebrow": "Kontakt", "heading": "Porozmawiajmy.",
        "text": "<p>Masz pytanie o urządzenie, zamówienie lub dostawę? Wypełnij formularz – odpowiemy na podany adres e-mail.</p>",
        "show_seller": True, "seller_heading": "Sprzedawca", "form_heading": "Napisz do nas",
        "consent_text": "Zapoznałem(-am) się z <a href=\"/pages/polityka-prywatnosci\" title=\"Polityka prywatności\">Polityką prywatności</a> i wyrażam zgodę na kontakt w sprawie mojego zapytania.",
        "success_message": "Dziękujemy. Wiadomość została wysłana – odpowiemy najszybciej, jak to możliwe.",
        "padding_top": 80, "padding_bottom": 112}),
})

# ------------------------------------------------------------------ dokumenty
def legal(name, title, chapters, show_seller=False):
    write("page.%s.json" % name, {
        "main": section("klarvo-legal", {
            "color_scheme": "scheme-1", "eyebrow": "Dokumenty", "fallback_title": title, "updated": "",
            "source": "auto", "show_toc": True, "show_seller": show_seller, "seller_heading": "Dane sprzedawcy",
            "notice": "<p><strong>Szkic struktury dokumentu.</strong> Treść wymaga uzupełnienia danymi sprzedawcy i weryfikacji przez prawnika przed publikacją sklepu. Fragmenty w nawiasach kwadratowych to wskazówki do uzupełnienia.</p>",
            "notice_public": False, "padding_top": 72, "padding_bottom": 112},
            [("chapter", {"heading": h, "text": "<p>[%s]</p>" % t}) for h, t in chapters]),
    })


legal("regulamin", "Regulamin sklepu", [
    ("§1. Postanowienia ogólne", "Uzupełnij: zakres regulaminu, adres internetowy sklepu, sposoby kontaktu ze sprzedawcą"),
    ("§2. Definicje", "Uzupełnij: Sprzedawca, Klient, Konsument, Przedsiębiorca na prawach konsumenta, Umowa sprzedaży, Towar, Zamówienie"),
    ("§3. Dane sprzedawcy", "Uzupełnij pełne dane identyfikujące sprzedawcę (dane rejestrowe, adres, NIP, e-mail, telefon)"),
    ("§4. Wymagania techniczne i usługi elektroniczne", "Uzupełnij: wymagania techniczne, rodzaje usług świadczonych drogą elektroniczną (formularz kontaktowy, konto klienta), warunki ich zawierania i rozwiązywania, tryb reklamacji usług"),
    ("§5. Składanie zamówień i zawarcie umowy", "Uzupełnij: przebieg składania zamówienia, moment zawarcia umowy, potwierdzenie zamówienia na trwałym nośniku"),
    ("§6. Ceny i płatności", "Uzupełnij: informacja, czy ceny zawierają VAT, dostępne metody płatności, termin płatności"),
    ("§7. Dostawa", "Uzupełnij: obszar dostawy, przewoźnicy, koszty i terminy – spójnie ze stroną Dostawa i płatności"),
    ("§8. Prawo odstąpienia od umowy", "Uzupełnij zgodnie z ustawą o prawach konsumenta: termin, sposób złożenia oświadczenia, wzór formularza odstąpienia, koszty zwrotu towaru, termin zwrotu płatności, wyjątki. Uwzględnij przedsiębiorców na prawach konsumenta"),
    ("§9. Reklamacje", "Uzupełnij: odpowiedzialność sprzedawcy za brak zgodności towaru z umową, sposób złożenia i termin rozpatrzenia reklamacji. Informację o gwarancji dodaj tylko wtedy, gdy gwarancja jest faktycznie udzielana"),
    ("§10. Pozasądowe sposoby rozpatrywania reklamacji", "Uzupełnij: informacje o pozasądowych sposobach rozpatrywania reklamacji i dochodzenia roszczeń"),
    ("§11. Dane osobowe", "Uzupełnij: odesłanie do Polityki prywatności"),
    ("§12. Postanowienia końcowe", "Uzupełnij: zasady zmiany regulaminu, prawo właściwe, data wejścia w życie"),
])
legal("polityka-prywatnosci", "Polityka prywatności", [
    ("1. Administrator danych", "Uzupełnij: pełne dane administratora danych osobowych i dane kontaktowe w sprawach ochrony danych"),
    ("2. Cele i podstawy prawne przetwarzania", "Uzupełnij: cele przetwarzania (realizacja zamówień, kontakt, obsługa reklamacji, obowiązki podatkowe, marketing) i odpowiadające im podstawy prawne z RODO"),
    ("3. Odbiorcy danych", "Uzupełnij: kategorie odbiorców – m.in. dostawca platformy sklepu (Shopify), operatorzy płatności, przewoźnicy, biuro rachunkowe"),
    ("4. Przekazywanie danych poza EOG", "Uzupełnij po weryfikacji dokumentacji dostawców usług (w tym Shopify): czy i na jakiej podstawie dane są przekazywane poza Europejski Obszar Gospodarczy"),
    ("5. Okres przechowywania danych", "Uzupełnij: okresy przechowywania dla poszczególnych celów"),
    ("6. Prawa osób, których dane dotyczą", "Uzupełnij: prawo dostępu, sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia danych, sprzeciwu, cofnięcia zgody oraz prawo wniesienia skargi do Prezesa Urzędu Ochrony Danych Osobowych"),
    ("7. Dobrowolność podania danych", "Uzupełnij: które dane są niezbędne do zawarcia umowy, a które są dobrowolne"),
    ("8. Pliki cookies", "Uzupełnij: odesłanie do Polityki cookies"),
    ("9. Zmiany polityki prywatności", "Uzupełnij: zasady aktualizacji dokumentu i data obowiązywania"),
])
legal("polityka-cookies", "Polityka cookies", [
    ("1. Czym są pliki cookies", "Uzupełnij: krótkie wyjaśnienie, czym są pliki cookies i podobne technologie"),
    ("2. Rodzaje wykorzystywanych plików cookies", "Uzupełnij: cookies niezbędne, funkcjonalne, analityczne, marketingowe – zgodnie z faktycznie używanymi narzędziami i aplikacjami"),
    ("3. Pliki cookies platformy Shopify", "Uzupełnij na podstawie aktualnej dokumentacji Shopify dotyczącej plików cookies"),
    ("4. Zgoda i zarządzanie preferencjami", "Uzupełnij: sposób wyrażania i wycofywania zgody. Skonfiguruj baner zgód w panelu Shopify (Ustawienia → Prywatność klientów)"),
    ("5. Ustawienia przeglądarki", "Uzupełnij: jak zarządzać plikami cookies w ustawieniach przeglądarki"),
    ("6. Kontakt", "Uzupełnij: dane kontaktowe w sprawach plików cookies"),
])
legal("dostawa-i-platnosci", "Dostawa i płatności", [
    ("Obszar dostawy", "Uzupełnij: kraje lub obszar, na który realizowana jest wysyłka"),
    ("Przewoźnicy i koszty dostawy", "Uzupełnij: dostępne formy dostawy i ich koszty – spójnie z ustawieniami wysyłki w Shopify"),
    ("Czas realizacji zamówienia", "Uzupełnij: czas przygotowania przesyłki i orientacyjny czas doręczenia"),
    ("Metody płatności", "Uzupełnij: metody płatności aktywne w Shopify Checkout"),
    ("Faktury i dowody zakupu", "Uzupełnij: zasady wystawiania faktur i paragonów"),
    ("Odbiór przesyłki", "Uzupełnij: zalecenia dotyczące sprawdzenia przesyłki przy odbiorze i postępowania w razie uszkodzenia"),
])
legal("zwroty-i-reklamacje", "Zwroty i reklamacje", [
    ("Odstąpienie od umowy", "Uzupełnij zgodnie z ustawą o prawach konsumenta: termin na odstąpienie, sposób złożenia oświadczenia, formularz odstąpienia"),
    ("Jak zwrócić produkt", "Uzupełnij: adres do zwrotów, termin odesłania towaru, kto ponosi koszt odesłania, sposób zapakowania"),
    ("Zwrot płatności", "Uzupełnij: termin i sposób zwrotu płatności"),
    ("Reklamacja – brak zgodności towaru z umową", "Uzupełnij: jak złożyć reklamację, wymagane informacje, termin rozpatrzenia, uprawnienia konsumenta"),
    ("Gwarancja", "Uzupełnij tylko wtedy, gdy gwarancja jest faktycznie udzielana: gwarant, okres i warunki gwarancji. W przeciwnym razie usuń ten rozdział"),
    ("Formularze do pobrania", "Uzupełnij: linki do formularza odstąpienia od umowy i formularza reklamacyjnego"),
])
legal("informacje-o-sprzedawcy", "Informacje o sprzedawcy", [
    ("Dane rejestrowe", "Dane wyświetlane powyżej pochodzą z Ustawień motywu (Dane sprzedawcy). Uzupełnij je i zweryfikuj z wpisem w KRS lub CEIDG"),
    ("Kontakt", "Uzupełnij: preferowane kanały kontaktu i godziny obsługi"),
    ("Adres do zwrotów i reklamacji", "Uzupełnij, jeżeli jest inny niż adres siedziby"),
], show_seller=True)
print("ok")
