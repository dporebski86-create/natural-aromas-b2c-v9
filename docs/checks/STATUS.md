# Odbiór lokalny V9

W środowisku roboczym z Node 24, Chromium i Blenderem 4.3.2 wykonano testy zawarte w logach. clean.log pochodzi z osobnej instalacji npm ci. Logi budowania zawierają ostrzeżenia narzędziowe, m.in. o dyrektywie use client w bibliotece ikon. Nie zatrzymały kompilacji.

Przypadki 3D uruchomiono w WebGL 2 z programowym rendererem. Funkcjonalne testy koszyka i panelu wykonano oddzielnie. 27 szerokości dotyczy testu zastępczego sklepu. W przypadku panelu sprawdzono 320, 393, 768, 1024 i 1440 px. Brak automatycznie wykrytych problemów axe w zbadanym zakresie sklepu nie jest pełnym audytem dostępności.

Nie testowano konta Google AI Studio, natywnego Windows, fizycznych smartfonów, prawdziwego operatora, księgowości, wysyłek ani wdrożenia. Przed uruchomieniem zewnętrznym wymagane są produkcyjne mechanizmy tożsamości, TLS, izolacja środowisk, dostawcy, obsługa klientów, monitoring, weryfikacja treści, ceny i procedury formalne. Lokalny test nie stanowi zgody na sprzedaż.
